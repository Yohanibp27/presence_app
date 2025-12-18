import axios from "axios";

export const scanAttendance = async (data, token) => {
  const res = await axios.post(`http://localhost:3000/attendances/scan`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const getAttendances = async (token) => {
  const res = await axios.get(`http://localhost:3000/attendances`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};
