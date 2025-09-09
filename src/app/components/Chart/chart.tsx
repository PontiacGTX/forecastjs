"use client"
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import ToggleComponent from '../Chart/toggle/toggle';
import chartStyle from '../Chart/styles/chart.module.css';
import { MACD, MACDIndicator, CCI, CCIIndicator } from '@/app/data/models/HistoricalData';

// Importación dinámica de los módulos de IgniteUI para evitar errores de SSR
const IgrFinancialChart = dynamic(
  () => import('igniteui-react-charts').then((mod) => mod.IgrFinancialChart),
  { ssr: false }
);

interface ChartProps{
 src:string,
 chartTitle:string,
 charType:string,
 time:string|null,
 limit:number,
 period1:number,
 period2:number,
 signalPeriod:number,
 indicatorTypes?:string
};
function ChartComponent<T extends object>({
    src,
    chartTitle ='Chart',
    charType='',
    time=null,
    limit=0,
    period1=0,
    period2=0, 
    indicatorTypes='MovingAverageConvergenceDivergence'
}: ChartProps) {
const [showChart, setValue] = useState(false);
const [data, setData] = useState<T[]>([]);
const [isChartReady, setIsChartReady] = useState(false);

// Detectar si el usuario prefiere modo oscuro
const [isDarkMode, setIsDarkMode] = useState(false);

useEffect(() => {
  const checkDarkMode = () => {
    setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
  };
  
  checkDarkMode();
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', checkDarkMode);
  
  return () => mediaQuery.removeEventListener('change', checkDarkMode);
}, []);

    useEffect(() => {
        const initializeModules = async () => {
            try {
                const { IgrDataChartInteractivityModule, IgrFinancialChartModule } = await import('igniteui-react-charts');
                IgrDataChartInteractivityModule.register();
                IgrFinancialChartModule.register();
                setIsChartReady(true);
            } catch (error) {
                console.error('Error al inicializar módulos de IgniteUI:', error);
            }
        };
        
        initializeModules();
    }, []);

    useEffect(()=>{
        if( charType==="currency"){
             getHistoricalData();
        }
        else if( charType==='MACD'){
           console.log('Getting MACD data...');
           getMACDData().then(dat=>{
                     setMACD(dat); 
           }).catch(error => {
               console.error('Error getting MACD data:', error);
           });
        }
        else if( charType==='CCI'){
           console.log('Getting CCI data...');
           getCCIData().then(dat=>{
                     setCCI(dat); 
           }).catch(error => {
               console.error('Error getting CCI data:', error);
           });
        }
       
    },[charType, src, time, limit, period1, period2])

     async function getHistoricalData() {
        var dataResponse =await fetch(`/api/v1/Stats?currency=${src}&time=${time}&limit=${limit}`)
        var dataRes=(await dataResponse.json()) as T[];
        setData(dataRes)
    }
     async function getMACDData() {
        const url = `/api/v1/Stats/MACD?currency=${ src}&time=${time}&limit=${limit*12}&period1=${period1}&period2=${period2}`;
        console.log('Fetching MACD data from:', url);
        var dataResponse = await fetch(url);
        console.log('MACD API response status:', dataResponse.status);
        var dataRes = (await dataResponse.json()) as T[];
        console.log('MACD API response data:', dataRes);
        return dataRes;
    }
    async function setMACD(dat:any[]) {
        console.log('MACD Data received:', dat); // Debug log
        let macd:MACD[] = dat as MACD[];
        const macdDataSet = macd.map(item => ({
            Date: new Date(item.dateTime),  
            MacdLine: item.macdLine,
            SignalLine: item.signalLine,
            Histogram: item.histogram,
            Open: item.Open,   
            High: item.High,
            Low: item.Low,
            Close: item.Close,
            })); 
        setData(macdDataSet as T[]);
    }

    async function getCCIData() {
        const url = `/api/v1/Stats/CCI?currency=${ src}&time=${time}&limit=${limit*12}&period=${period1}`;
        console.log('Fetching CCI data from:', url);
        var dataResponse = await fetch(url);
        console.log('CCI API response status:', dataResponse.status);
        var dataRes = (await dataResponse.json()) as T[];
        console.log('CCI API response data:', dataRes);
        return dataRes;
    }

    async function setCCI(dat:any[]) {
        console.log('CCI Data received:', dat);
        let cci:CCI[] = dat as CCI[];
        const cciDataSet = cci.map(item => ({
            Date: new Date(item.dateTime),
            CCI: item.cci,
            Open: item.Open,   
            High: item.High,
            Low: item.Low,
            Close: item.Close,
            })); 
        console.log('CCI Data processed:', cciDataSet);
        setData(cciDataSet as T[]);
    }

    return (
    <div style={{ width: "100%", maxWidth: "100%" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
        <ToggleComponent onToggle={setValue} />
      </div>

      <div style={{ width: "100%", maxWidth: "100%" }}>
      {showChart && isChartReady && 
      (<div style={{ 
        height: "500px", 
        width: "100%", 
        maxWidth: "100%",
        backgroundColor: isDarkMode ? "#1a1a1a" : "white",
        borderRadius: "8px",
        boxShadow: isDarkMode ? "0 2px 8px rgba(255, 255, 255, 0.1)" : "0 2px 8px rgba(0, 0, 0, 0.1)",
        padding: "16px",
        border: isDarkMode ? "1px solid #333" : "1px solid #e0e0e0"
      }}>
        <IgrFinancialChart
          width="100%"
          height="100%"
          chartType="Line"
          thickness={2}
          chartTitle={chartTitle}
          yAxisTitle="Value"
          yAxisMode="PercentChange"
          dataSource={ data}
          indicatorTypes={indicatorTypes}
        />
      </div>)}
      {showChart && !isChartReady && (
        <div style={{ 
          height: "500px", 
          width: "100%", 
          maxWidth: "100%", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center",
          backgroundColor: isDarkMode ? "#1a1a1a" : "white",
          borderRadius: "8px",
          boxShadow: isDarkMode ? "0 2px 8px rgba(255, 255, 255, 0.1)" : "0 2px 8px rgba(0, 0, 0, 0.1)",
          padding: "16px",
          border: isDarkMode ? "1px solid #333" : "1px solid #e0e0e0"
        }}>
          <p style={{ color: isDarkMode ? "#fff" : "#333", fontSize: "16px" }}>Loading Chart...</p>
        </div>
      )}
        </div>
    </div>
  );
};

export default ChartComponent;
