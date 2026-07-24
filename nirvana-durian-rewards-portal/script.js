const records=[

{
agent:"Agent Alpha",
region:"Central",
unit:5,
status:"Issued"
},

{
agent:"Agent Beta",
region:"North",
unit:3,
status:"Pending"
},

{
agent:"Agent Charlie",
region:"South",
unit:8,
status:"Issued"
}

];


// KPI

document.getElementById("cases").innerHTML =
records.length;


document.getElementById("units").innerHTML =
records.reduce((sum,item)=>sum+item.unit,0);



let issued =
records.filter(x=>x.status==="Issued").length;


document.getElementById("rate").innerHTML =
Math.round((issued/records.length)*100)+"%";



// Table

let html="";


records.forEach(x=>{

html+=`

<tr>

<td>${x.agent}</td>

<td>${x.region}</td>

<td>${x.unit}</td>

<td>${x.status}</td>

</tr>

`;

});


document.getElementById("records").innerHTML=html;