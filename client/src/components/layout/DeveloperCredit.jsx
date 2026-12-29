import React from 'react';
export default function DeveloperCredit({dark=false}) {
 return <div className={'text-center text-sm py-4 '+(dark?'text-gray-300':'text-gray-600')}>
 <p className="font-semibold">Made by Shubham</p>
 <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-2">
 <a className="hover:underline" href="tel:+918174871687">+91 8174871687</a>
 <a className="hover:underline" href="mailto:kshubham35413@gmail.com">kshubham35413@gmail.com</a>
 <a className="hover:underline" href="https://github.com/shubhamshubham66" target="_blank" rel="noopener noreferrer">GitHub</a>
 <a className="hover:underline" href="https://www.linkedin.com/in/shubham-33b135362" target="_blank" rel="noopener noreferrer">LinkedIn</a>
 </div></div>;
}
