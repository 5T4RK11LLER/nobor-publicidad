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
  '<!-- header -->': 'src/components/header/header.html',
  '<!-- footer -->': 'src/components/footer/footer.html',
  '<!-- contact-form -->': 'src/components/contact-form/contact-form.html',
};

const enIngles = (ruta) => ruta.replace(/\.html$/, '.en.html');

function renderPageTemplate(templatePath, filename) {
  // Sube una carpeta por cada nivel de la página
  const base = '../'.repeat(filename.split('/').length - 1) || './';
  let html = read(templatePath);

  Object.entries(components).forEach(([marca, ruta]) => {
    // En inglés usa la versión .en.html, si existe
    const usarIngles = filename.startsWith('en/') && fs.existsSync(resolve(enIngles(ruta)));
    html = html.replace(marca, () => read(usarIngles ? enIngles(ruta) : ruta));
  });

  return html.replace(/(src|href)="\/(?!\/)/g, `$1="${base}`);
}

// Le dice a Webpack qué HTML debe vigilar
const watchHtmlPlugin = {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('WatchHtml', (compilation) => {
      const parciales = Object.values(components)
        .flatMap((ruta) => [ruta, enIngles(ruta)])
        .filter((ruta) => fs.existsSync(resolve(ruta)));

      [...parciales, ...pages.map((p) => p.template)]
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