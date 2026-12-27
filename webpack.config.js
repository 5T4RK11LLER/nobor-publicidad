const path = require('path');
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

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: {
      main: path.resolve(__dirname, 'src/ts/main.ts'),
    },
    output: {
      filename: 'js/[name].[contenthash].js',
      path: path.resolve(__dirname, 'dist'),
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
      ...pages.map(
        (page) =>
          new HtmlWebpackPlugin({
            template: path.resolve(__dirname, page.template),
            filename: page.filename,
            chunks: ['main'],
          })
      ),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, 'public'),
            to: path.resolve(__dirname, 'dist'),
            noErrorOnMissing: true,
          },
        ],
      }),
      ...(isProd
        ? [new MiniCssExtractPlugin({ filename: 'css/[name].[contenthash].css' })]
        : []),
    ],
    devServer: {
      static: { directory: path.resolve(__dirname, 'dist') },
      port: 3000,
      open: true,
      hot: true,
    },
  };
};