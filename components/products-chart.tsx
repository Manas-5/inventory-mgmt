"use client"; //turn this component into a client component, so we can use the recharts library, which is a client side library
import recharts, { AreaChart, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area } from "recharts";
/* This Component will have a prop, that is going to be the data for the chart */
/*CharData needs to be defined, it will have the type of the data that we are going to pass to the chart component, for example if we are using a line chart we can have an array of objects with the date and the value, if we are using a bar chart we can have an array of objects with the category and the value, etc. */

/*Chardata will be an array of objects that has the y and x axes values */

interface ChartData {
    week: string;
    Products: number;
}

export default function ProductsChart({data}: {data: ChartData[]}) {
    return <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%"> 
            <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3"  stroke="#f0f0f0" />
                <XAxis dataKey="week" stroke="666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="666" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: "#d4d5ef", borderColor: "#a4a7e6", color: "#8b5cf6" }} />
                <Legend />
                <Area type="monotone" dataKey="Products" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} dot={{fill: "#8b5cf6", r: 4}} activeDot={{ r: 8 }} />
            </AreaChart>
        </ResponsiveContainer>

    </div>

}