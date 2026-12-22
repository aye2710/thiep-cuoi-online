declare module "lunar-javascript" {
  export class Lunar {
    getYear(): number;
    getMonth(): number;
    getDay(): number;
  }

  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    getLunar(): Lunar;
  }
}
