const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const resolve = (p) => path.resolve(__dirname, p);
const read = (p) => fs.readFileSync(resolve(p), 'utf8');

// Español en la raíz, inglés en /en/
const idiomas = ['es', 'en'];
const rutas = ['home', 'about-mark', 'about-edit', 'about-web', 'about-nobor', 'contact'];

const pages = idiomas.flatMap((idioma) =>
  rutas.map((ruta) => {
    const carpeta = ruta === 'home' ? '' : `${ruta}/`;
    const prefijo = idioma === 'en' ? 'en/' : '';

    return {
      name: `${idioma}-${ruta}`,
      filename: `${prefijo}${carpeta}index.html`,
      template: `src/pages/${idioma}/${ruta}/index.html`,
    };
  })
);

const components = {
  '<!-- header -->': 'header',
  '<!-- footer -->': 'footer',
  '<!-- contact-form -->': 'contact-form',
};

// Busca el HTML de un componente en las distribuciones más habituales
function buscarComponente(nombre, idioma) {
  const opciones = [
    `src/components/${idioma}/${nombre}/${nombre}.html`,
    `src/components/${idioma}/${nombre}/${nombre}.${idioma}.html`,
    `src/components/${idioma}/${nombre}.html`,
    `src/components/${idioma}/${nombre}.${idioma}.html`,
    `src/components/${nombre}/${idioma}/${nombre}.html`,
    `src/components/${nombre}/${idioma}/${nombre}.${idioma}.html`,
  ];
  const ruta = opciones.find((opcion) => fs.existsSync(resolve(opcion)));

  if (!ruta) {
    throw new Error(`No encuentro "${nombre}" (${idioma}). Probé:\n${opciones.join('\n')}`);
  }
  return ruta;
}

function renderPageTemplate(templatePath, filename) {
  // Sube una carpeta por cada nivel de la página
  const base = '../'.repeat(filename.split('/').length - 1) || './';
  const idioma = filename.startsWith('en/') ? 'en' : 'es';
  let html = read(templatePath);

  Object.entries(components).forEach(([marca, nombre]) => {
    // Solo busca el componente si la página lo usa
    if (html.includes(marca)) {
      html = html.replace(marca, () => read(buscarComponente(nombre, idioma)));
    }
  });

  return html.replace(/(src|href)="\/(?!\/)/g, `$1="${base}`);
}

// Le dice a Webpack qué HTML debe vigilar
const watchHtmlPlugin = {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('WatchHtml', (compilation) => {
      // Vigila la carpeta entera de componentes y cada página
      compilation.contextDependencies.add(resolve('src/components'));

      pages.map((p) => p.template)
        .forEach((file) => compilation.fileDependencies.add(resolve(file)));
    });
  },
};

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: {
      main: resolve('src/ts/main.ts'),
    },
    output: {
      filename: 'js/[name].[contenthash].js',
      path: resolve('dist'),
      publicPath: 'auto',
      clean: true,
    },
    resolve: {
      extensions: ['.ts', '.js'],
    },
    devtool: isProd ? false : 'eval-source-map',
    module: {
      rules: [
        {
          test: /\.ts$/i,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.s?css$/i,
          use: [
            isProd ? MiniCssExtractPlugin.loader : 'style-loader',
            'css-loader',
            'sass-loader',
          ],
        },
        {
          test: /\.(png|jpe?g|gif|webp|svg)$/i,
          type: 'asset/resource',
          generator: { filename: 'assets/images/[name].[hash][ext]' },
        },
        {
          test: /\.(woff2?|eot|ttf|otf)$/i,
          type: 'asset/resource',
          generator: { filename: 'assets/fonts/[name].[hash][ext]' },
        },
      ],
    },
    plugins: [
      watchHtmlPlugin,
      ...pages.map(
        (page) =>
          new HtmlWebpackPlugin({
            filename: page.filename,
            chunks: ['main'],
            cache: false,
            templateContent: () => renderPageTemplate(page.template, page.filename),
          })
      ),
      new CopyWebpackPlugin({
        patterns: [{ from: resolve('public'), to: resolve('dist'), noErrorOnMissing: true }],
      }),
      ...(isProd
        ? [new MiniCssExtractPlugin({ filename: 'css/[name].[contenthash].css' })]
        : []),
    ],
    devServer: {
      static: { directory: resolve('public') },
      watchFiles: ['src/**/*.html'],
      port: 3000,
      open: true,
      hot: true,
    },
  };
};