import { CreationOptional, InferAttributes, InferCreationAttributes, Model } from "sequelize";
export declare class Company extends Model<InferAttributes<Company>, InferCreationAttributes<Company>> {
    id: CreationOptional<string>;
    name: string;
    slug: string;
    email: string | null;
    phone: string | null;
    website: string | null;
    address: string | null;
    isActive: CreationOptional<boolean>;
    createdAt: CreationOptional<Date>;
    updatedAt: CreationOptional<Date>;
}
