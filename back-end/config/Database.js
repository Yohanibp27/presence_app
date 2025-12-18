import { Sequelize } from "sequelize";

const db = new Sequelize("my-app", "root", "", {
  host: "localhost",
  dialect: "mysql",
  timezone: "+07:00", // WIB
  dialectOptions: {
    timezone: "Asia/Jakarta", // pastikan tidak convert ke UTC
    // dateStrings: true,
  },
  logging: false,
});

export default db;
