import { NextRequest } from "next/server";
import { SendResponse, GetSearchParams } from "../../RequestHelper";
import { HistoricalDataPoint, HistoricalResponse } from "@/app/data/models/HistoricalData";

export async function GET(req:NextRequest)
{
   let search = GetSearchParams(req);
   let time = search.get('time')??'hours';
   let currency = search.get('currency') ?? 'BTC';
   let limit = search.get('limit') ??'120';
   let url=`https://data-api.coindesk.com/index/cc/v1/historical/${time}?market=cadli&instrument=${currency}-USD&limit=${limit}&aggregate=1&fill=true&apply_mapping=true&response_format=JSON`;
   var result = await fetch(url)
   let json = await result.json();
   let response = json as HistoricalResponse;
   return SendResponse(response.Data);
}




