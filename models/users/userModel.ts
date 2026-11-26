import { DataTypes, Model, ModelDefined, Optional } from "sequelize";

import sequelize from "../../db/dbInstance.js";
import { Company } from "../companies/companyModel.js";

export const USER_ROLES = ["admin", "manager", "employee"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface UserAttributes {
  id: string;
  companyId: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserCreationAttributes = Optional<
  UserAttributes,
  "id" | "role" | "isActive" | "createdAt" | "updatedAt"
>;

export type UserInstance = Model<UserAttributes, UserCreationAttributes>;

const userModel: ModelDefined<UserAttributes, UserCreationAttributes> =
  sequelize.define<UserInstance, UserAttributes>(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      companyId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "companies", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      firstName: {
        type: DataTypes.STRING(80),
        allowNull: false,
        validate: { notEmpty: true, len: [1, 80] },
      },
      lastName: {
        type: DataTypes.STRING(80),
        allowNull: false,
        validate: { notEmpty: true, len: [1, 80] },
      },
      email: {
        type: DataTypes.STRING(254),
        allowNull: false,
        unique: {
          name: "users_email_unique",
          msg: "Email is already registered",
        },
        validate: { isEmail: true },
      },
      // Store only the bcrypt hash, never the plain password.
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM(...USER_ROLES),
        allowNull: false,
        defaultValue: "employee",
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      tableName: "users",
      timestamps: true,
      underscored: true,
      indexes: [{ name: "users_company_id_index", fields: ["company_id"] }],
      hooks: {
        beforeValidate(user) {
          const email = user.getDataValue("email");
          if (email) {
            user.setDataValue("email", email.trim().toLowerCase());
          }
        },
      },
    },
  );

Company.hasMany(userModel, { as: "users", foreignKey: "companyId" });
userModel.belongsTo(Company, { as: "company", foreignKey: "companyId" });

export default userModel;
