import { useContext } from "react"
import { UserInfoActionsContext, UserInfoContext } from "./UserInfoContexts"

export const useUserActions = () => {
    return useContext(UserInfoActionsContext)
}

export const useUserContext = () => {
    return useContext(UserInfoContext)
}