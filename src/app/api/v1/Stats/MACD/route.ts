import { NextRequest } from "next/server";
import { SendResponse, GetSearchParams } from "../../../RequestHelper";
import { HistoricalDataPoint, HistoricalResponse, MACDIndicator,type MACD } from "@/app/data/models/HistoricalData";


export async function GET(req: NextRequest) {
  let search = GetSearchParams(req);
  let time = search.get('time');
  let currency = search.get('currency') ?? 'BTC';
  let limit = search.get('limit') ?? '120';
  let period1 = search.get('period1') ?? '26';
  let period2 = search.get('period2') ?? '12';


  let url = `https://data-api.coindesk.com/index/cc/v1/historical/${time}?market=cadli&instrument=${currency}-USD&limit=${limit}&aggregate=1&fill=true&apply_mapping=true&response_format=JSON`;
  
  var result = await fetch(url);
  let json = await result.json();
  let serverResponse = json as HistoricalResponse;
  

  let response: MACDIndicator = {
    macdIndicator: [],
  };

  const period1_EMA = parseInt(period1);
  const period2_EMA = parseInt(period2);
  const signalPeriod = 9;

  let emaShortArr: number[] = [];
  let emaLongArr: number[] = [];
  let macdLine: number[] = [];
  let signalLine: number[] = [];

  const kShort = 2 / (period1_EMA + 1);
  const kLong = 2 / (period2_EMA + 1);
  const kSignal = 2 / (signalPeriod + 1);

  
  for (let index = 0; index < serverResponse.Data.length; index++) {
    const close = serverResponse.Data[index].CLOSE;
    const dateTime = new Date(serverResponse.Data[index].TIMESTAMP);
    


    if (index % period1_EMA === period1_EMA - 1 || index === 0) {
      let startIdx = Math.max(0, index - period1_EMA + 1);
      let smaShort =
        serverResponse.Data
          .slice(startIdx, index + 1)
          .reduce((sum, d) => sum + d.CLOSE, 0) / (index - startIdx + 1);

      if (emaShortArr.length === 0) {
        emaShortArr.push(smaShort);
      } else {
        let prevEMA = emaShortArr[emaShortArr.length - 1];
        let ema = (close - prevEMA) * kShort + prevEMA;
        emaShortArr.push(ema);
      }
    }
    else if (emaShortArr.length > 0) {
      let prevEMA = emaShortArr[emaShortArr.length - 1];
      let ema = (close - prevEMA) * kShort + prevEMA;
      emaShortArr.push(ema);
    }

    if (index % period2_EMA === period2_EMA - 1 || index === 0) {
      let startIdx = Math.max(0, index - period2_EMA + 1);
      let smaLong =
        serverResponse.Data
          .slice(startIdx, index + 1)
          .reduce((sum, d) => sum + d.CLOSE, 0) / (index - startIdx + 1);
      if (emaLongArr.length === 0) {
        emaLongArr.push(smaLong);
      } else {
        let prevEMA = emaLongArr[emaLongArr.length - 1];
        let ema = (close - prevEMA) * kLong + prevEMA;
        emaLongArr.push(ema);
      }
    }
    else if (emaLongArr.length > 0) {
      let prevEMA = emaLongArr[emaLongArr.length - 1];
      let ema = (close - prevEMA) * kLong + prevEMA;
      emaLongArr.push(ema);
    }

    if (emaShortArr.length > 0 && emaLongArr.length > 0) {
      let macdVal = emaShortArr[emaShortArr.length - 1] - emaLongArr[emaLongArr.length - 1];
      macdLine.push(macdVal);

      if (signalLine.length === 0) {
        signalLine.push(macdVal);
      } else {
        let prevSignal = signalLine[signalLine.length - 1];
        let signalVal = (macdVal - prevSignal) * kSignal + prevSignal;
        signalLine.push(signalVal);
      }

      response.macdIndicator.push({
        macdLine: macdVal,
        signalLine: signalLine[signalLine.length - 1],
        histogram: macdVal - signalLine[signalLine.length - 1],
        dateTime: dateTime,
        Close:serverResponse.Data[index].CLOSE,
        Low:serverResponse.Data[index].LOW,
        Open:serverResponse.Data[index].OPEN,
        High:serverResponse.Data[index].HIGH
      });
    }
  }

  
  return SendResponse(response.macdIndicator);
}
