import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import webpack from 'webpack';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nodeEnv = process.env.NODE_ENV || 'local';

const envFiles = {
  local: '.env.local',
  development: '.env.dev',
  test: '.env.test',
  production: '.env.prod',
};

const envFile = envFiles[nodeEnv];

if (envFile) {
  const envFilePath = path.resolve(__dirname, envFile);

  // El archivo es opcional: CI y producción pueden usar variables del sistema.
  if (fs.existsSync(envFilePath)) {
    const result = dotenv.config({
      path: envFilePath,
      override: false,
    });

    if (result.error) {
      throw new Error(`Error loading ${envFile}: ${result.error.message}`);
    }
  }
}

/**
 * Solo exponemos variables expresamente autorizadas.
 * Las variables del sistema tienen prioridad sobre los archivos .env.
 */
const allowedKeys = ['API_BASE_URL', 'APP_ENV', 'DOMAIN_IMG', 'DOMAIN_WEB'];

const envKeys = allowedKeys.reduce((acc, key) => {
  const value = process.env[key];

  if (value === undefined || value === null || value.trim() === '') {
    throw new Error(`Missing required env var: ${key}`);
  }

  acc[`process.env.${key}`] = JSON.stringify(value);

  return acc;
}, {});

export default {
  entry: '/src/frontend/main.ts',

  mode: nodeEnv === 'production' ? 'production' : 'development',

  output: {
    path: path.resolve(__dirname, 'public/dist'),
    filename: 'bundle.js',
    publicPath: '/dist/',
    clean: true,
  },

  resolve: {
    extensions: ['.ts', '.js'],
  },

  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: {
          loader: 'swc-loader',
          options: {
            jsc: {
              parser: {
                syntax: 'typescript',
              },
              target: 'esnext',
            },
            module: {
              type: 'es6',
            },
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },

  plugins: [
    new webpack.DefinePlugin(envKeys),

    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
  ],

  devtool: false,
};
