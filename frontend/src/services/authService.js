import axios from 'axios';

const API_URL = 'http://localhost:3001/api/auth';

export const login = async (dni, password) => {
  const res = await axios.post(`${API_URL}/login`, { dni, password });
  const { token, usuario } = res.data;

  return {
    token,
    ...usuario  // devuelve usuario_id, nombres, apellidos, rol
  };
};
