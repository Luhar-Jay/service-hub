import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from "sequelize";

import sequelize from "../../db/dbInstance.js";

export class Company extends Model<
  InferAttributes<Company>,
  InferCreationAttributes<Company>
> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare slug: string;
  declare email: string | null;
  declare phone: string | null;
  declare website: string | null;
  declare address: string | null;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Company.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { notEmpty: true, len: [2, 150] },
    },
    slug: {
      type: DataTypes.STRING(160),
      allowNull: false,
      unique: { name: "companies_slug_unique", msg: "Company slug already exists" },
      validate: { notEmpty: true, is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
    },
    email: {
      type: DataTypes.STRING(254),
      allowNull: true,
      validate: { isEmail: true },
    },
    phone: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      validate: { isUrl: true },
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: true,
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
    sequelize,
    tableName: "companies",
    modelName: "Company",
    timestamps: true,
    underscored: true,
  },
);
