import type {Question} from "../src/components/Quiz";
type Row = Omit<Question,"topic"|"subject">;
type Topics = {subject:string;section:string;topic:string;count:number;weight:number|null}[];
type Request = {subject:string;choices:number[];count:number;seed:number;offset:number};
export function plan(topics:Topics,args:Request):{questions:{group:number;row:number}[];offset:number};
export function sample(topics:Topics,bank:Row[][],args:Request):{questions:Question[];offset:number};
