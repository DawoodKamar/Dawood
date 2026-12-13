const small='.pitch{font-size:21px}'
const weights=small+'.pitch{font-weight:750}.pitch span{font-weight:555;margin-top:.12em}'
const trio=small+'.pitch{font-size:20px;font-weight:640;line-height:1.15}.pitch span:last-child{font-weight:540}'
const title=small+'.pitch{order:-1}.masthead p{font-weight:560}.pitch span{font-weight:570}'
const sky='#ffed77'
export const cases=[
 [sky,'','I build and run squirro.com.<span>I used to fix 18‑wheelers.</span>'],
 [sky,weights,'I build and run squirro.com solo.<span>I used to fix 18‑wheelers.</span>'],
 [sky,trio,'I build and run squirro.com.<span>I’m the whole web team.</span><span>I used to fix 18‑wheelers.</span>'],
 [sky,title,'I build squirro.com and its demos.<span>I used to fix 18‑wheelers.</span>'],
 [sky,weights,'I’m Squirro’s one-person web team.<span>I used to fix 18‑wheelers.</span>'],
 [sky,title,'I build squirro.com. It’s a web team of one.<span>I used to fix 18‑wheelers.</span>'],
 [sky,small,'I build and run squirro.com.<span>I’m Squirro’s one-person web team.</span>'],
 [sky,trio,'I build squirro.com and its demos.<span>It’s a one-person web team.</span><span>I used to fix 18‑wheelers.</span>']
]
