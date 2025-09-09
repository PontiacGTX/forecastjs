"use client"
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './sidebar.module.css';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const indicators = [
  { id: 'MACD', name: 'MACD', description: 'Moving Average Convergence Divergence' },
  { id: 'CCI', name: 'CCI', description: 'Commodity Channel Index' },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const router = useRouter();

  const handleIndicatorClick = (indicatorId: string) => {
    router.push(`/dashboard?indicator=${indicatorId}`);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className={styles.overlay}
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h2>Indicators</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className={styles.menu}>
          <ul className={styles.indicatorList}>
            {indicators.map((indicator) => (
              <li key={indicator.id} className={styles.indicatorItem}>
                <button
                  className={styles.indicatorButton}
                  onClick={() => handleIndicatorClick(indicator.id)}
                >
                  <div className={styles.indicatorName}>{indicator.name}</div>
                  <div className={styles.indicatorDescription}>{indicator.description}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
