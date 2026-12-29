import {createContext,useContext} from 'react'
export const AccountContext=createContext(null)
export function initials(name){
 const parts=(name||'').trim().split(/\s+/).filter(Boolean)
 if(!parts.length)return ''
 return (parts[0][0]+(parts.length>1?parts[parts.length-1][0]:'')).toUpperCase()
}
export function AccountName(){
 const account=useContext(AccountContext)
 return account?.name?.trim()||''
}
export function AccountBadge(){
 const account=useContext(AccountContext)
 return initials(account?.name)
}
