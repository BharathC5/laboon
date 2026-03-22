// ─── LAGOON CONSTANTS ────────────────────────────────────────────
// Edit initial people, transactions, and categories here.

export const INIT_PEOPLE = ["You", "Priya", "Arjun", "Meera", "Ravi"]

export const INIT_TRANSACTIONS = [
  { id:1,  date:"2026-03-18", desc:"Dinner at Toit",       amount:2400, paidBy:"You",   splitMode:"Equal",      people:["You","Priya","Arjun"],        splitAmounts:{You:800,  Priya:800,  Arjun:800},        category:"Food",          tags:["dining"]       },
  { id:2,  date:"2026-03-17", desc:"Uber to airport",      amount:650,  paidBy:"Priya", splitMode:"Equal",      people:["You","Priya"],                 splitAmounts:{You:325,  Priya:325},                   category:"Transport",     tags:["travel"]       },
  { id:3,  date:"2026-03-15", desc:"Netflix subscription", amount:649,  paidBy:"You",   splitMode:"Equal",      people:["You","Meera","Ravi"],          splitAmounts:{You:216,  Meera:216,  Ravi:217},         category:"Entertainment", tags:["subscription"] },
  { id:4,  date:"2026-03-14", desc:"Groceries - D-Mart",   amount:1820, paidBy:"Arjun", splitMode:"Unequal",    people:["You","Arjun","Priya"],         splitAmounts:{You:400,  Arjun:1020, Priya:400},        category:"Groceries",     tags:["essentials"]   },
  { id:5,  date:"2026-03-12", desc:"Movie - RRR rerun",    amount:1200, paidBy:"Meera", splitMode:"Equal",      people:["You","Priya","Arjun","Meera"], splitAmounts:{You:300,  Priya:300,  Arjun:300,Meera:300}, category:"Entertainment", tags:["movies"]     },
  { id:6,  date:"2026-03-10", desc:"Electricity bill",     amount:3200, paidBy:"You",   splitMode:"Percentage", people:["You","Ravi"],                  splitAmounts:{You:1920, Ravi:1280},                   category:"Utilities",     tags:["bills"]        },
  { id:7,  date:"2026-03-08", desc:"Coffee and breakfast", amount:480,  paidBy:"You",   splitMode:"Equal",      people:["You","Priya"],                 splitAmounts:{You:240,  Priya:240},                   category:"Food",          tags:["cafe"]         },
  { id:8,  date:"2026-03-05", desc:"Zomato delivery",      amount:890,  paidBy:"Ravi",  splitMode:"Shares",     people:["You","Ravi","Meera"],          splitAmounts:{You:222,  Ravi:445,   Meera:223},        category:"Food",          tags:["delivery"]     },
  { id:9,  date:"2026-02-28", desc:"Weekend trip fuel",    amount:2100, paidBy:"Arjun", splitMode:"Equal",      people:["You","Arjun","Meera","Priya"], splitAmounts:{You:525,  Arjun:525,  Meera:525,Priya:525}, category:"Travel",      tags:["trip"]         },
  { id:10, date:"2026-02-20", desc:"Badminton court",      amount:600,  paidBy:"You",   splitMode:"Equal",      people:["You","Arjun","Ravi"],          splitAmounts:{You:200,  Arjun:200,  Ravi:200},         category:"Health",        tags:["sport"]        },
  { id:11, date:"2026-02-14", desc:"Valentine dinner",     amount:3600, paidBy:"You",   splitMode:"Equal",      people:["You","Priya"],                 splitAmounts:{You:1800, Priya:1800},                  category:"Food",          tags:["dining"]       },
  { id:12, date:"2026-01-25", desc:"Internet bill Jan",    amount:999,  paidBy:"Ravi",  splitMode:"Equal",      people:["You","Ravi"],                  splitAmounts:{You:499,  Ravi:500},                    category:"Utilities",     tags:["bills"]        },
]

export const INIT_PROMPTS = [
  { id:1, title:"Monthly Review",    tags:["Monthly"],       prompt:"Analyze my spending for this month. Identify the top 3 categories and suggest where I can cut back.",            lastRun:"Mar 15" },
  { id:2, title:"Trip Budget Check", tags:["Trip","Travel"], prompt:"Compare my travel and dining expenses vs last month. Am I on budget for the Goa trip?",                          lastRun:"Mar 10" },
  { id:3, title:"Who Owes Most",     tags:["Balances"],      prompt:"Summarize outstanding balances. Who should I collect from first based on the amount owed?",                      lastRun:null     },
  { id:4, title:"30-Day Snapshot",   tags:["Trend"],         prompt:"Give me a 30-day spending snapshot. Highlight any unusual spikes and compare to the 30 days before that.",       lastRun:null     },
]

export const CATEGORIES  = ["Food","Transport","Entertainment","Groceries","Utilities","Travel","Health","Other"]
export const SPLIT_MODES = ["Equal","Unequal","Percentage","Shares"]

export const CAT_COLORS = {
  Food:"#E76F51", Transport:"#264653", Entertainment:"#E9C46A",
  Groceries:"#F4A261", Utilities:"#2A9D8F", Travel:"#457B9D",
  Health:"#6A994E", Other:"#6B7A8D",
}
export const CAT_ICONS = {
  Food:"🍽", Transport:"🚗", Entertainment:"🎬", Groceries:"🛒",
  Utilities:"💡", Travel:"✈", Health:"❤️", Other:"📌",
}

// Period options used across the whole app
export const PERIODS = [
  { id:"7d",     label:"Last 7 days"   },
  { id:"30d",    label:"Last 30 days"  },
  { id:"90d",    label:"Last 90 days"  },
  { id:"365d",   label:"This year"     },
  { id:"all",    label:"All time"      },
  { id:"custom", label:"Custom range"  },
]
