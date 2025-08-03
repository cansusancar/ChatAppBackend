import jwt from 'jsonwebtoken';
import config from 'config';

export const generateAuthToken = (id: string) => {
  return jwt.sign({ id }, config.get('jwt.secret'), {
    expiresIn: config.get('jwt.expiresIn'),
  });
};

export const decodeAuthToken = (token: string) => {
  return jwt.verify(token, config.get('jwt.secret'));
};
