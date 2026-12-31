import type {Question} from "../src/components/Quiz";
type Row = Omit<Question,"topic"|"subject">;
type Topics = {block?:string;subject:string;section:string;topic:string;count:number;weight:number|null}[];
export type Seen = Record<number,number[]>;
type Request = {seen?:Seen;subject:string;choices:number[];count:number;seed:number;offset:number};
export function plan(topics:Topics,args:Request):{questions:{group:number;row:number}[];offset:number;seen?:Seen};
export function sample(topics:Topics,bank:Row[][],args:Request):{questions:Question[];offset:number};
