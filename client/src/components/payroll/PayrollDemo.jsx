import React, { useState } from 'react';
import Card from '../ui/Card';
const money = n => '₹' + n.toLocaleString('en-IN');
const people = ['Rahul Sharma','Priya Patel','Amit Kumar'];
const month = n => new Date(2026,n-1,1).toLocaleString('en',{month:'long'});
function makeRows(admin) {
 const now = new Date();
 return (admin ? people : ['Demo Employee']).flatMap((name,i) => Array.from({length:3},(_,j)=>{
 const d = new Date(now.getFullYear(),now.getMonth()-j,1);
 const basic=30000+i*5000, hra=basic*.4, allowance=5000, bonus=2000, pf=basic*.12, tax=2000, insurance=500;
 return {id:'DEMO-'+i+'-'+d.getFullYear()+'-'+(d.getMonth()+1),name,month:d.getMonth()+1,year:d.getFullYear(),basic,hra,allowance,bonus,pf,tax,insurance,gross:basic+hra+allowance+bonus,net:basic+hra+allowance+bonus-pf-tax-insurance,status:j===0?'Pending':'Simulated paid'};
 }));
}
export default function PayrollDemo({admin=false}) {
 const [rows,setRows]=useState(()=>makeRows(admin));
 const [slip,setSlip]=useState(null);
 const [payment,setPayment]=useState(null);
 const [receipt,setReceipt]=useState('');
 const print=()=>window.print();
 const complete=()=>{
 if(!payment)return;
 const ref='demo_payout_'+Date.now();
 setRows(old=>old.map(r=>r.id===payment.id?{...r,status:'Simulated paid',ref}:r));
 setReceipt(ref);setPayment(null);
 };
 return <Card className="mt-6">
 <style>{'@media print { body * { visibility:hidden !important; } #demo-payslip, #demo-payslip * { visibility:visible !important; } #demo-payslip { position:absolute; left:0; top:0; width:100%; background:white; color:black; } #demo-payslip button { display:none; } }'}</style>
 <div className="flex flex-wrap justify-between gap-2 mb-4"><div><h2 className="text-lg font-bold">Demo payroll & salary slips</h2><p className="text-sm text-gray-500">Sample records only. Not actual wages or transactions.</p></div><span className="text-xs font-bold bg-amber-100 text-amber-800 rounded px-3 py-2">RAZORPAY MOCK MODE</span></div>
 <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr className="border-b text-gray-500">{['Employee','Period','Gross','Net','Status','Actions'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-b"><td className="p-2">{r.name}</td><td className="p-2">{month(r.month)} {r.year}</td><td className="p-2">{money(r.gross)}</td><td className="p-2 font-semibold">{money(r.net)}</td><td className="p-2">{r.status}</td><td className="p-2"><button className="text-blue-700 underline mr-3" onClick={()=>setSlip(r)}>View slip</button>{admin&&r.status==='Pending'&&<button className="text-green-700 underline" onClick={()=>{setReceipt('');setPayment(r)}}>Simulate payout</button>}</td></tr>)}</tbody></table></div>
 {receipt&&<p role="status" className="mt-3 text-green-700">Mock payout successful: {receipt}. No money transferred.</p>}
 {payment&&<div className="mt-4 border rounded-lg p-4 bg-blue-50"><h3 className="font-bold">RazorpayX payout simulator</h3><p>{payment.name} · {money(payment.net)}</p><p className="text-sm">Local simulation only; no bank details or Razorpay API calls.</p><div className="flex gap-3 mt-3"><button className="bg-blue-700 text-white rounded px-3 py-2" onClick={complete}>Confirm simulated payout</button><button onClick={()=>setPayment(null)}>Cancel</button><button onClick={()=>{setReceipt('');setPayment(null);}}>Simulate failure / close</button></div></div>}
 {slip&&<div id="demo-payslip" className="mt-5 border rounded-lg p-5"><div className="flex justify-between"><div><h3 className="text-xl font-bold">DAYFLOW | Salary slip</h3><p className="text-sm text-amber-700">DEMO — NOT A VALID PAYSLIP</p></div><button onClick={()=>setSlip(null)}>Close</button></div><p className="mt-3">{slip.name} · {month(slip.month)} {slip.year} · {slip.id}</p><div className="grid sm:grid-cols-2 gap-4 my-4">{[['Earnings',[['Basic',slip.basic],['HRA',slip.hra],['Allowance',slip.allowance],['Bonus',slip.bonus],['Gross',slip.gross]]],['Deductions',[['Provident fund',slip.pf],['Tax',slip.tax],['Insurance',slip.insurance],['Total deductions',slip.gross-slip.net]]]].map(([title,items])=><div key={title}><h4 className="font-bold border-b">{title}</h4>{items.map(([k,v])=><div key={k} className="flex justify-between py-1"><span>{k}</span><span>{money(v)}</span></div>)}</div>)}</div><p className="font-bold text-lg">Net salary: {money(slip.net)}</p><p>{rows.find(r=>r.id===slip.id)?.status}</p><button className="mt-4 bg-blue-700 text-white rounded px-4 py-2" onClick={print}>Print / Save as PDF</button></div>}
 </Card>;
}
