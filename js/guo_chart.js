// 郭金瑞 | 24001011125 | 2026-12-15
"use strict";
let guoStats, guoChart;
async function guoDashboard() {
  const guoRefresh=guoById("refresh");
  guoRefresh.disabled=true;
  try {
    guoStats=await guoRpc("stats");
    for (const guoType of ["courses","categories","chapters"])
      guoById("total_"+guoType).textContent=guoStats[guoType];
    guoById("updated").textContent="更新于 "+new Date().toLocaleTimeString("zh-CN",{hour12:false});
    guoRefresh.onclick=async()=>{
      try {guoReport("");await guoDashboard();guoDrawChart();}
      catch(guoError){guoReport(guoError.message,true);}
    };
  } finally { guoRefresh.disabled=false; }
}
function guoDrawChart() {
  const guoBox=guoById("chart");
  const guoValues=guoStats.distribution;
  guoBox.style.height=Math.max(278,guoValues.length*58+55)+"px";
  if (!guoChart) {
    guoChart=echarts.init(guoBox,null,{renderer:"svg"});
    new ResizeObserver(()=>guoChart.resize()).observe(guoBox);
  }
  guoBox.setAttribute("aria-label",guoValues.map(guoItem=>guoItem.name+" "+guoItem.courses+" 门").join("，"));
  guoById("chart_note").textContent=guoValues.length ? "共 "+guoStats.categories+" 个分类 · "+guoStats.courses+" 门课程" : "还没有分类，请先新增分类。";
  guoChart.setOption({
    animationDuration:380,grid:{left:0,right:40,top:8,bottom:12,containLabel:true},
    tooltip:{trigger:"axis",renderMode:"richText",axisPointer:{type:"shadow"}},
    xAxis:{type:"value",minInterval:1,splitLine:{lineStyle:{color:"#e7eeec",type:"dashed"}}},
    yAxis:{type:"category",inverse:true,data:guoValues.map(guoItem=>guoItem.name),
      axisLine:{show:false},axisTick:{show:false},axisLabel:{color:"#425764",fontSize:13,width:106,overflow:"truncate",margin:12}},
    series:[{type:"bar",name:"课程数量",barMaxWidth:24,
      label:{show:true,position:"right",distance:9,color:"#15473c",fontWeight:"bold"},
      itemStyle:{borderRadius:[0,6,6,0],color:new echarts.graphic.LinearGradient(0,0,1,0,[{offset:0,color:"#078e76"},{offset:1,color:"#27c499"}])},
      data:guoValues.map(guoItem=>guoItem.courses)}]
  },true);
}
