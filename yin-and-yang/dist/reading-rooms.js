import {bookendDesigns} from './reading-bookends.js';

export const booksPerShelf=12,maxShelfRows=100;
export const roomFinishes={cedar:'Cedar',walnut:'Walnut',ink:'Ink blue',linen:'Warm linen'};
export const loadShelfRows=value=>Number.isInteger(value)?Math.max(2,Math.min(maxShelfRows,value)):2;
const validPosition=position=>Number.isInteger(position)&&position>=0&&position<booksPerShelf*maxShelfRows;

export function loadBookends(value){
  const positions=new Map();
  for(const item of Array.isArray(value)?value:[]){
    if(!validPosition(item?.position)||!Object.hasOwn(bookendDesigns,item.kind))continue;
    positions.set(item.position,{position:item.position,kind:item.kind,facing:item.facing==='right'?'right':'left'});
  }
  return [...positions.values()];
}

export function loadReadingRoom(value,books){
  if(!value||typeof value!=='object')return undefined;
  const bookends=loadBookends(value.bookends),positions=new Map();
  const occupied=new Set(bookends.map(item=>item.position)),members=new Set(books);
  for(const item of Array.isArray(value.positions)?value.positions:[]){
    if(!members.has(item?.id)||positions.has(item.id)||!validPosition(item.position)||occupied.has(item.position))continue;
    positions.set(item.id,item.position);occupied.add(item.position);
  }
  return {finish:Object.hasOwn(roomFinishes,value.finish)?value.finish:'cedar',
    rows:shelfRowCount(loadShelfRows(value.rows),occupied),bookends,
    positions:[...positions].map(([id,position])=>({id,position}))};
}

export function shelfSlots(books,bookends,positionOf){
  const slots=new Map(bookends.map(item=>[item.position,{bookend:item}])),overflow=[];
  for(const book of books){
    const position=positionOf(book);
    if(validPosition(position)&&!slots.has(position))slots.set(position,book);
    else overflow.push(book);
  }
  let position=0;
  for(const book of overflow){
    while(slots.has(position))position++;
    slots.set(position,book);
  }
  return slots;
}

export function shelfRowCount(minimum,positions){
  let rows=minimum;
  for(const position of positions)rows=Math.max(rows,Math.floor(position/booksPerShelf)+1);
  return rows;
}

export function readingRoomLayout(collection,books){
  const room=loadReadingRoom(collection.room||{},collection.books);
  const order=new Map(collection.books.map((id,index)=>[id,index]));
  const positions=new Map(room.positions.map(({id,position})=>[id,position]));
  const members=books.filter(book=>order.has(book.id)).sort((a,b)=>order.get(a.id)-order.get(b.id));
  const slots=shelfSlots(members.filter(book=>!book.library?.archived),room.bookends,book=>positions.get(book.id));
  return {room,members,slots,rows:shelfRowCount(room.rows,slots.keys())};
}

export function updateReadingRoom(collection,books,id,action,target){
  const {room,slots,rows}=readingRoomLayout(collection,books);
  if(action==='finish'){
    if(!Object.hasOwn(roomFinishes,target))return {error:'Choose a shelf finish.'};
    room.finish=target;
  }else if(action==='add-shelf'){
    if(rows>=maxShelfRows)return {error:'The shelf limit has been reached.'};
    room.rows=rows+1;
  }else if(action==='save-bookend'){
    const [bookend]=loadBookends([target]);
    if(!bookend||bookend.position>=rows*booksPerShelf)return {error:'Choose a shelf slot.'};
    if(slots.has(bookend.position)&&!(id===bookend.position&&slots.get(id)?.bookend))return {error:'That slot is occupied.'};
    slots.delete(id);slots.set(bookend.position,{bookend});
    room.bookends=[...room.bookends.filter(item=>item.position!==id),bookend];
  }else if(action==='remove-bookend'){
    if(slots.get(id)?.bookend)slots.delete(id);
    room.bookends=room.bookends.filter(item=>item.position!==id);
  }else if(action==='place'||action==='move'){
    const from=[...slots].find(([,book])=>book.id===id)?.[0];
    const to=action==='place'?target:[...slots].find(([,book])=>book.id===target)?.[0];
    if(from===undefined||!validPosition(to)||to>=rows*booksPerShelf||to===from)return {error:'Choose another position.'};
    const displaced=slots.get(to);
    if(displaced?.bookend)return {error:'Move the bookend before using that slot.'};
    const book=slots.get(from);
    slots.delete(from);
    if(displaced)slots.set(from,displaced);
    slots.set(to,book);
  }else return {error:'Unknown room action.'};
  if(['place','move','save-bookend'].includes(action)){
    room.positions=[...slots].flatMap(([position,book])=>book.bookend?[]:[{id:book.id,position}]);
  }
  return {collection:{...collection,room}};
}

export function readingIndexKey(title){
  return /^[A-Z]/.exec(title.trim().normalize('NFKD').toUpperCase())?.[0]||'#';
}
