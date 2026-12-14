import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function NavigateLogin(){const nav=useNavigate();useEffect(()=>{nav('/login',{replace:true})},[nav]);return null}
