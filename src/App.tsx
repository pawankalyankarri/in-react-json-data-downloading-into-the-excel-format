import { useEffect, useRef, useState } from 'react'
import './App.css'
import ValidationReport from './MyComponents/ValidationReport'
import axios from 'axios'
import TableWiseValidationReport from './MyComponents/TableWiseValidationReport'

function App() {
  const [data,setData] = useState([])
  const mountRef = useRef<boolean>(false)
  useEffect(()=>{
    if(mountRef.current) return;
    mountRef.current = true
    axios.get("./JsonData.json").then(res=>setData(res.data.data)).catch(err=>console.log(err))
  },[])

  return (
   <div className='w-full h-full'>
    
      <ValidationReport  data = {data} />
      {/* <TableWiseValidationReport isOpen = {true} data = {data} onClose={()=>{}}/> */}
   </div>
  )
}

export default App
