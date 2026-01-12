const express= require('express');

const app=express();
app.get('/seecond',(req,res)=>{
    res.send('this is my file');
});