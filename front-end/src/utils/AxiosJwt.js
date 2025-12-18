import axios from "axios";

const getAxiosJWT = () => {
  const token = localStorage.getItem("token");

  return axios.create({
    baseURL: "http://localhost:3000",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export default getAxiosJWT;
