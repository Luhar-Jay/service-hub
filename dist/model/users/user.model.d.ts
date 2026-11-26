import { CreationOptional, InferAttributes, InferCreationAttributes, Model } from "sequelize";
export declare const USER_ROLES: readonly ["admin", "manager", "employee"];
export type UserRole = (typeof USER_ROLES)[number];
export declare class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    id: CreationOptional<string>;
    companyId: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    role: CreationOptional<UserRole>;
    isActive: CreationOptional<boolean>;
    createdAt: CreationOptional<Date>;
    updatedAt: CreationOptional<Date>;
}
