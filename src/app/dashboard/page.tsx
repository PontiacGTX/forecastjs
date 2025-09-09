"use client"
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import ChartComponent from '../components/Chart/chart';
import Sidebar from '../components/Sidebar/sidebar';
import styles from './dashboard.module.css';

export default function Dashboard() {
  const searchParams = useSearchParams();
  const indicator = searchParams.get('indicator') || 'MACD';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Configuración específica para cada indicador
  const getIndicatorConfig = (indicatorType: string) => {
    switch (indicatorType) {
      case 'MACD':
        return {
          src: "BTC",
          chartTitle: "Bitcoin MACD Analysis",
          charType: "MACD",
          time: "hours",
          limit: 100,
          period1: 12,
          period2: 26,
          signalPeriod: 9,
          indicatorTypes: "MovingAverageConvergenceDivergence"
        };
      case 'RSI':
        return {
          src: "BTC",
          chartTitle: "Bitcoin RSI Analysis",
          charType: "RSI",
          time: "hours",
          limit: 100,
          period1: 14,
          period2: 0,
          signalPeriod: 0,
          indicatorTypes: "RelativeStrengthIndex"
        };
      case 'CCI':
        return {
          src: "BTC",
          chartTitle: "Bitcoin Commodity Channel Index",
          charType: "CCI",
          time: "hours",
          limit: 100,
          period1: 20,
          period2: 0,
          signalPeriod: 0,
          indicatorTypes: "CommodityChannelIndex"
        };
      default:
        return {
          src: "BTC",
          chartTitle: "Bitcoin Price Chart",
          charType: "currency",
          time: "hours",
          limit: 100,
          period1: 12,
          period2: 26,
          signalPeriod: 9,
          indicatorTypes: "MovingAverageConvergenceDivergence"
        };
    }
  };

  const config = getIndicatorConfig(indicator);

  return (
    <div className={styles.dashboard}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className={styles.header}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ width: "100px" }}></div> {/* Spacer for centering */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <h1 className={styles.title}>Trading Dashboard</h1>
            <p className={styles.subtitle}>Indicator: {indicator}</p>
          </div>
          <button 
            onClick={() => setSidebarOpen(true)}
            style={{
              background: "none",
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: "14px",
              color: "#333"
            }}
          >
            📊 Indicators
          </button>
        </div>
      </div>
      
      <div className={styles.chartContainer}>
        <ChartComponent
          src={config.src}
          chartTitle={config.chartTitle}
          charType={config.charType}
          time={config.time}
          limit={config.limit}
          period1={config.period1}
          period2={config.period2}
          signalPeriod={config.signalPeriod}
          indicatorTypes={config.indicatorTypes}
        />
      </div>
    </div>
  );
}
