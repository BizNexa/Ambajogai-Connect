import { createContext } from "react";

type UserState = {
    user: {
        name: string;
        email: string;
        profile_image: string;
        email_verified_at: string;
        created_at: string;
        updated_at: string;
    }
    token: string;
}

export const UserContext = createContext({
    user: {
        user: {
            name: "",
            email: "",
            profile_image: "",
            email_verified_at: "",
            created_at: "",
            updated_at: "",
        },
        token: "",
    },
    setUser: (user: UserState) => { }
});