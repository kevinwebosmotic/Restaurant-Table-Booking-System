import User from "./user.model";

export const createUser = async (data: any) => {
    return await User.create(data);
};

export const findUserByEmail = async (email: string) => {
    return await User.findOne({ email });
};

export const findUserById = async (id: string) => {
    return await User.findById(id);
};

export const updateRefreshToken = async (userId: string, refreshToken: string | null) => {
    return await User.findByIdAndUpdate(userId, { refreshToken }, { new: true });
};

export const findUserByRefreshToken = async (refreshToken: string) => {
    return await User.findOne({ refreshToken });
};
