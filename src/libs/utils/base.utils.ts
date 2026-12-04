import * as isemail from 'isemail';

export const isEmail = (email: string): boolean => {
  return isemail.validate(email);
};
