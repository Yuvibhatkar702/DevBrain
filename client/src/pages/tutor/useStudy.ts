import {useState} from 'react';
import {useAuth} from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

// Only persist on explicit updates. Keep separate keys for each signed-in account.
export function useStudy<T>(section:string, initial:T):[T,(value:T)=>void] {
  const {user} = useAuth();
  const id = user?._id || user?.id;
  const key = 'devi-v1:' + id + ':' + section;
  function read() {
    try {return id ? JSON.parse(localStorage.getItem(key) || 'null') ?? initial : initial}
    catch {return initial}
  }
  const [entry,setEntry] = useState(()=>({key,value:read()}));
  if(entry.key!==key) setEntry({key,value:read()});
  return [entry.key===key ? entry.value : initial, value=>{
    setEntry({key,value});
    if(id) try {localStorage.setItem(key,JSON.stringify(value))}
    catch {toast.error('Browser storage full. New changes will only last for this session.')}
  }];
}
