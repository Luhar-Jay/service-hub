import { DataTypes, Model, } from "sequelize";
import sequelize from "../../config/database.js";
import { Company } from "../companies/company.model.js";
export const USER_ROLES = ["admin", "manager", "employee"];
export class User extends Model {
}
User.init({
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
        unique: { name: "users_email_unique", msg: "Email is already registered" },
        validate: { isEmail: true },
    },
    // Store only a bcrypt hash here. Never store the user's plain password.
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
}, {
    sequelize,
    tableName: "users",
    modelName: "User",
    timestamps: true,
    underscored: true,
    indexes: [{ name: "users_company_id_index", fields: ["company_id"] }],
    hooks: {
        beforeValidate(user) {
            if (user.email)
                user.email = user.email.trim().toLowerCase();
        },
    },
});
Company.hasMany(User, { as: "users", foreignKey: "companyId" });
User.belongsTo(Company, { as: "company", foreignKey: "companyId" });
//# sourceMappingURL=user.model.js.map