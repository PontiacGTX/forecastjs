import { NextRequest } from "next/server";
import { SendResponse, GetSearchParams } from "../../../RequestHelper";
import { HistoricalDataPoint, HistoricalResponse, CCIIndicator, type CCI } from "@/app/data/models/HistoricalData";

export async function GET(req: NextRequest) {
  let search = GetSearchParams(req);
  let time = search.get('time');
  let currency = search.get('currency') ?? 'BTC';
  let limit = search.get('limit') ?? '120';
  let period = search.get('period') ?? '20';

  console.log('CCI API called with params:', { time, currency, limit, period });

  let url = `https://data-api.coindesk.com/index/cc/v1/historical/${time}?market=cadli&instrument=${currency}-USD&limit=${limit}&aggregate=1&fill=true&apply_mapping=true&response_format=JSON`;
  console.log('Fetching data from URL:', url);
  
  var result = await fetch(url);
  let json = await result.json();
  let serverResponse = json as HistoricalResponse;
  
  console.log('Raw API response:', serverResponse);
  console.log('Data length:', serverResponse.Data?.length || 0);

  let response: CCIIndicator = {
    cciIndicator: [],
  };

  const periodCCI = parseInt(period);

  console.log('Starting CCI calculation with', serverResponse.Data.length, 'data points');
  
  for (let index = periodCCI - 1; index < serverResponse.Data.length; index++) {
    const close = serverResponse.Data[index].CLOSE;
    const high = serverResponse.Data[index].HIGH;
    const low = serverResponse.Data[index].LOW;
    const dateTime = new Date(serverResponse.Data[index].TIMESTAMP);
    
    if (index < periodCCI + 5) { // Log first few iterations
      console.log(`Index ${index}: Close=${close}, High=${high}, Low=${low}, Date=${dateTime}`);
    }

    // Calculate Typical Price (TP) = (High + Low + Close) / 3
    const typicalPrice = (high + low + close) / 3;
    
    // Get the last 'period' typical prices
    const typicalPrices: number[] = [];
    for (let i = index - periodCCI + 1; i <= index; i++) {
      const tp = (serverResponse.Data[i].HIGH + serverResponse.Data[i].LOW + serverResponse.Data[i].CLOSE) / 3;
      typicalPrices.push(tp);
    }
    
    // Calculate Simple Moving Average of Typical Prices
    const smaTP = typicalPrices.reduce((sum, tp) => sum + tp, 0) / periodCCI;
    
    // Calculate Mean Deviation
    const meanDeviation = typicalPrices.reduce((sum, tp) => sum + Math.abs(tp - smaTP), 0) / periodCCI;
    
    // Calculate CCI
    const cci = meanDeviation === 0 ? 0 : (typicalPrice - smaTP) / (0.015 * meanDeviation);

    // Push to response
    response.cciIndicator.push({
      cci: cci,
      dateTime: dateTime,
      Close: close,
      Low: low,
      Open: serverResponse.Data[index].OPEN,
      High: high
    });
  }

  return SendResponse(response.cciIndicator);
}
