const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const pages = [
  { name: 'home', filename: 'index.html', template: 'src/pages/home/index.html' },
  { name: 'about-mark', filename: 'about-mark/index.html', template: 'src/pages/about-mark/index.html' },
  { name: 'about-edit', filename: 'about-edit/index.html', template: 'src/pages/about-edit/index.html' },
  { name: 'about-web', filename: 'about-web/index.html', template: 'src/pages/about-web/index.html' },
  { name: 'about-nobor', filename: 'about-nobor/index.html', template: 'src/pages/about-nobor/index.html' },
  { name: 'contact', filename: 'contact/index.html', template: 'src/pages/contact/index.html' },
];

const resolve = (p) => path.resolve(__dirname, p);
const read = (p) => fs.readFileSync(resolve(p), 'utf8');

const headerPath = 'src/components/header/header.html';
const footerPath = 'src/components/footer/footer.html';
const formPath = 'src/components/contact-form/contact-form.html';

// Se leen de nuevo en cada compilación
function renderPageTemplate(templatePath, filename) {
  // La home está en la raíz; las demás páginas, una carpeta más adentro
  const base = filename.includes('/') ? '../' : './';

  return read(templatePath)
    .replace('<!-- header -->', () => read(headerPath))
    .replace('<!-- footer -->', () => read(footerPath))
    .replace('<!-- contact-form -->', () => read(formPath))
    .replace(/(src|href)="\/(?!\/)/g, `$1="${base}`);
}

// Le dice a Webpack qué HTML debe vigilar
const watchHtmlPlugin = {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('WatchHtml', (compilation) => {
      [headerPath, footerPath, formPath, ...pages.map((p) => p.template)]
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
          test: /\.html$/i,
          include: resolve('src/components'),
          type: 'asset/source',
        },
        {
          test: /\.html$/i,
          exclude: resolve('src/components'),
          loader: 'html-loader',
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
        patterns: [
          {
            from: resolve('public'),
            to: resolve('dist'),
            noErrorOnMissing: true,
          },
        ],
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