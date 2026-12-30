import type { Exercise, Lesson, Path } from './types.ts'
import type { Story } from './stories.ts'
import { coreUnits } from './units.ts'

type Q = Exclude<Exercise, { type: 'story' }>
/** Teaching card. */
const learn = (title: string, body: string, source?: [string, string]): Q => ({ type: 'learn', title, body, source })
/** Pick one. The first option is right; the app shuffles. */
const pick = (q: string, options: string[], why: string, context?: string): Q => ({ type: 'choice', q, options, why, context })
const sort = (q: string, buckets: [string, string], items: [string, 0 | 1][], why: string): Q => ({ type: 'sort', q, buckets, items, why })
const order = (q: string, items: string[], why: string): Q => ({ type: 'order', q, items, why })
const spot = (q: string, parts: string[], answer: number, why: string): Q => ({ type: 'spot', q, parts, answer, why })

interface NewLesson { title: string; story: Story; note: string; exercises: Q[] }

/** Lessons written for the ten paths. The other shared lessons live in units.ts. */
export const added: Record<string, NewLesson> = {
  // 2. What only you bring
  'human-1': { title: 'Hear what is not said', note: 'I heard every word. I missed what was meant.',
    story: { who: 'Marcus', job: 'Hotel concierge', beats: [
      'A guest tells Marcus, "The room is fine." She has moved her bags to the door.',
      'The hotel app logs it: guest satisfied. It suggests a spa voucher.',
      'Marcus asks if she slept. She did not, the lift is next to her wall. He moves her to a quiet floor before she has to complain.'],
      keep: ['He noticed that her words and her bags did not match', 'He had better vouchers to give', 'He sent the voucher faster than the app would have done'],
      why: 'The app took her words at face value. Marcus read the whole situation.',
      move: 'In your next conversation, ask one follow-up question before you give an answer.' },
    exercises: [
      learn('Words are only part of it', 'People often say "fine" when they are not. You pick up tone, timing, faces and history without trying. AI mostly works from what it is given, so the clue nobody typed is where you have the edge.'),
      pick('A colleague says "no rush" but asks about it three times. What is the best reply?', ['"What does this hold up for you?"', '"Great, I will do it next month."', '"You said there was no rush."', '"Please send that in writing."'], 'Repeating a question is a signal. Asking what depends on it brings out the real deadline.'),
      sort('What could an AI see in the notes, and what would you only know from being there?', ['In the notes', 'Only from being there'], [['The customer bought twice this year', 0], ['She went quiet when price came up', 1], ['The meeting lasted 40 minutes', 0], ['Two people kept looking at each other', 1]], 'Write down what you saw. It makes your notes more useful than any automatic summary.'),
      pick('Which question is most likely to uncover the real problem?', ['What have you already tried?', 'Is everything OK?', 'Do you agree with me?', 'Shall I send you a link?'], 'It invites a story, not a yes or no. The story is where the problem hides.'),
    ] },
  'human-2': { title: 'Decide when nobody knows', note: 'I can list ten options. I do not have to live with any of them.',
    story: { who: 'Marcus', job: 'Hotel concierge', beats: [
      'A storm closes the roads. Forty guests need to leave, and there are two minibuses.',
      'The AI offers a tidy plan: go in order of booking number.',
      'Marcus sends a dialysis patient and a family with a baby first. He explains why to everyone in the lobby. Nobody argues.'],
      keep: ['He chose what mattered most and said why', 'He knew the storm would end', 'He let the booking system decide, to be fair'],
      why: 'The plan was tidy and wrong for the people in the room. He made a judgement and stood behind it.',
      move: 'Write down one decision you made this week and the reason. Would you say it out loud?' },
    exercises: [
      learn('Some questions have no answer key', 'AI is good at listing options. Choosing between them means deciding what matters most, and then living with it. That is judgement, and it gets better every time you explain your reasons and look back at how it went.'),
      order('You face a hard call with little time. Put the steps in order.', ['Say what matters most here', 'Pick the option that protects it', 'Tell people what you chose and why', 'Look back later at how it went'], 'If you name what matters first, the choice becomes easier to make and easier to explain.'),
      pick('You asked AI for advice and got five sensible options. What is missing?', ['Which one fits what you care about', 'A sixth option', 'Wording that sounds more confident', 'A longer explanation'], 'More options rarely help. Your priorities do, and only you can supply them.'),
      pick('Your decision turned out badly. What builds the most trust?', ['Say what you missed and what you will change', 'Explain that you did check, and the AI agreed with you', 'Say nobody could have known', 'Wait to see if anyone noticed'], 'People do not expect you to be right every time. They need to know you will be straight with them.'),
    ] },
  'human-3': { title: 'Be someone people trust', note: 'People do not trust me because I am polite. Noted, politely.',
    story: { who: 'Marcus', job: 'Hotel concierge', beats: [
      'A regular guest asks Marcus for the best seafood in town.',
      'The app recommends the place with the most five-star reviews.',
      'Marcus says, "Not this week, their chef just left." He sends the guest somewhere smaller. The guest has asked for him by name ever since.'],
      keep: ['He told the truth when it was not the easy answer', 'He knew every restaurant', 'He gave the guest a discount for the trouble of asking'],
      why: 'One honest answer was worth more than a hundred good reviews.',
      move: 'Keep one small promise today that nobody would chase you for.' },
    exercises: [
      learn('Trust is slow, so it is hard to copy', 'Anyone can get a polished answer from AI now. What is rare is a person who tells you the truth, admits what they do not know, and does what they said they would. That takes time, which is why it is hard to copy.'),
      sort('Does this build trust or use it up?', ['Builds it', 'Uses it up'], [['Saying "I don\'t know, I will find out"', 0], ['Sending an AI reply you did not read', 1], ['Calling before the deadline slips', 0], ['Agreeing to everything', 1]], 'Trust grows when your words match what happens next.'),
      pick('You used AI to write a message to a grieving client. What should you do before sending it?', ['Rewrite it so it says what you really mean', 'Check that it sounds professional and polite enough', 'Add a longer opening', 'Send it at a quiet time'], 'People can feel a message that could have gone to anyone. A shorter one that is yours is better.'),
      pick('Which promise should you make?', ['"You will hear from me by Thursday, even if it is not finished."', '"It will be perfect."', '"I will try to get to it soon."', '"The system will update you."'], 'It is specific, and you can keep it even if the work runs late.'),
    ] },
  'human-4': { title: 'Learn on purpose', note: 'If I do all your practice, only I get the practice.',
    story: { who: 'Marcus', job: 'Hotel concierge', beats: [
      'The hotel gets a new AI system. Half the team avoids it. Half lets it answer everything.',
      'It handles taxi and opening-time questions well. It is hopeless with anything local.',
      'Marcus gives it the taxi questions. He spends the spare hour each day meeting one local business. Six months later he runs guest experience.'],
      keep: ['He used the saved time to get better at something', 'He avoided the new system', 'He let it do the whole job and watched how it did'],
      why: 'The tool freed an hour. What he did with that hour is what changed his job.',
      move: 'Pick a 20-minute slot this week for learning. Put it in your calendar now.' },
    exercises: [
      learn('Use it, but do not stop practising', 'If AI does all of your thinking, your own skill fades. A good rule: try first, then ask AI to check you or push you further. You keep the skill and still get the speed.'),
      pick('You want to get better at writing. How should you use AI?', ['Write a draft, then ask what is unclear', 'Ask it to write, then change a word or two', 'Avoid it completely', 'Ask it to grade your talent'], 'You do the hard part, and you get feedback on it. That is what practice is.'),
      order('You want to learn a new skill this month. Put the steps in order.', ['Choose one small, real project', 'Try it badly', 'Get feedback on what went wrong', 'Try again with one change'], 'Real projects show you what to learn next. Reading about it first can go on forever.'),
      sort('Practice, or only feeling busy?', ['Real practice', 'Feels like practice'], [['Explaining the idea to a friend', 0], ['Saving ten videos for later', 1], ['Redoing the part you got wrong', 0], ['Reading the same notes again', 1]], 'If it is a little uncomfortable and you find out where you are wrong, it is working.'),
    ] },

  // 3. Hands-on work
  'labor-1': { title: 'Why hands are hard to copy', note: 'I have read every book about stairs. I have never met a stair.',
    story: { who: 'Dina', job: 'Electrician', beats: [
      'Dina opens a wall in a 90-year-old house. The plan shows two cables.',
      'Her tablet recognises the plan and gives neat instructions for two cables.',
      'She counts five, one of them warm. She stops, makes it safe, and traces every one before she touches anything.'],
      keep: ['She worked with the wall that was there, not the plan', 'She had a newer tablet', 'She worked from memory and did not need a plan at all'],
      why: 'Real buildings are full of surprises. She could see, feel and act on this one.',
      move: 'Watch someone do a hands-on job today. Spot one thing they do that no manual mentions.' },
    exercises: [
      learn('Every site is different', 'Robots do well where everything stays the same, like a factory line. Homes, building sites and gardens change every day. In the US, electrician jobs are projected to grow about 9% from 2024 to 2034. The average for all jobs is about 3%.', ['US Bureau of Labor Statistics', 'https://www.bls.gov/ooh/construction-and-extraction/electricians.htm']),
      sort('Which is easier for a machine, and which needs a person on site?', ['Easier for a machine', 'Needs a person there'], [['Packing identical boxes', 0], ['Fixing a leak behind an old sink', 1], ['Cutting 500 matching tiles', 0], ['Rewiring a house while people live in it', 1]], 'Same thing, same place, every time: a machine can learn it. Different every time: much harder.'),
      pick('What makes a repair in an old house so hard to automate?', ['No two are the same, and nothing matches the plan', 'Old houses are bigger', 'Robots are not strong enough to lift the old materials', 'It takes a long time'], 'Strength is not the issue. The surprises are.'),
      pick('Does "hands-on" mean a job will never change?', ['No, the paperwork, planning and tools will change', 'Yes, it is safe for ever', 'No, robots will take it all next year', 'Yes, if you ignore new tools'], 'Nobody can promise for ever. The hands-on part is hard to copy, and the work around it is already changing.'),
    ] },
  'labor-2': { title: 'Find the real fault', note: 'I said "replace the unit". The unit was not plugged in.',
    story: { who: 'Dina', job: 'Electrician', beats: [
      'A bakery\'s power keeps cutting out at 5am. Two people have already replaced the breaker.',
      'An AI helper reads the error and says: replace the breaker.',
      'Dina asks what happens at 5am. The ovens, the mixer and an old heater all start together. She moves one circuit. It never trips again.'],
      keep: ['She asked what was going on around the fault', 'She fitted a stronger breaker than the last two people', 'She replaced the part again'],
      why: 'The breaker was doing its job. The cause was in the bakery\'s morning, not in the box.',
      move: 'Next time something breaks, ask "what changed?" before you ask "what do I replace?"' },
    exercises: [
      learn('A symptom is not a cause', 'The obvious part is often only where the problem shows up. Good fixers ask when it happens, what changed, and what else is connected. AI can suggest likely causes, but it cannot walk around the room.'),
      order('A machine keeps stopping. Put the steps in order.', ['Make it safe', 'Ask when it happens and what changed', 'Test the likely causes one at a time', 'Fix it, then run it and watch'], 'Safety is always first. Testing one thing at a time tells you which change worked.'),
      pick('AI lists three likely causes for a leak. How do you use the list?', ['As a starting point for what to check', 'Do all three repairs to be sure', 'Do the first one, it is the most likely', 'Ignore it, you are the expert'], 'It can save you time by reminding you of causes. Your own checks decide which one is real.'),
      spot('Tap the line in this job note that is a guess, not something seen.', ['Water on floor under sink.', 'Pipe joint is wet to the touch.', 'The washing machine must be faulty.', 'Drip stops when tap is closed.'], 2, 'The other lines were observed. "Must be" is a guess, and guesses in a job note send the next person the wrong way.'),
    ] },
  'labor-3': { title: 'AI in your toolbox', note: 'I am a good clipboard. I should not be near the fuse box.',
    story: { who: 'Dina', job: 'Electrician', beats: [
      'Dina loses every Sunday evening to quotes and invoices.',
      'She talks to an AI app in the van. It turns her voice notes into a clean quote, but adds a five-year guarantee she never mentioned.',
      'She deletes the guarantee, checks the prices and sends it before the next job. Sundays are hers again.'],
      keep: ['She let it do the typing and checked what it promised', 'She let it send quotes by itself', 'She did all of the paperwork by hand so it was right'],
      why: 'She gave away the dull part and kept the part with her name on it.',
      move: 'Record a one-minute voice note about a job. Ask AI to turn it into a tidy message, then correct it.' },
    exercises: [
      learn('Let it do the van work', 'AI can help hands-on workers with quotes, messages, parts lists, translations and looking up manuals. Keep it away from the final word on safety. For gas, electricity, heights and load-bearing work, follow the rules where you live and use qualified people.'),
      sort('Good job for AI, or not?', ['Let AI help', 'Do not rely on it'], [['Turning voice notes into a quote', 0], ['Deciding whether a cable is dead', 1], ['Translating a message to a customer', 0], ['Saying a wall is safe to remove', 1]], 'If a mistake can hurt someone, test it properly or call someone qualified. A chatbot cannot see or measure it.'),
      spot('You said: "Paint two rooms, 450, start Monday." Tap what the AI got wrong.', ['Paint two rooms.', 'Total price 450.', 'Start on Monday.', 'Includes free touch-ups for a year.'], 3, 'You never offered that. Read every quote for extra promises before it goes out.'),
      pick('A photo app says the mushroom, the wire or the stain is "safe". What should you do?', ['Treat it as a guess and check it properly', 'Trust it if the app says it is over 90% sure', 'Take a second photo to confirm', 'Ask a different app'], 'A photo cannot show what is behind, inside or live. More photos do not fix that.'),
    ] },
  'labor-4': { title: 'Be the one they call back', note: 'You wiped your feet. I do not have feet, but I took notes.',
    story: { who: 'Dina', job: 'Electrician', beats: [
      'Two electricians quote for the same kitchen. Dina is not the cheapest.',
      'The other one sends a perfect AI-written quote within a minute, and never calls.',
      'Dina visits, points out a socket too close to the sink, and explains it in plain words. She gets the job, and then the neighbour\'s.'],
      keep: ['She made the customer feel safe and informed', 'She had the longest and most detailed quote', 'She was the cheapest'],
      why: 'A fast quote is easy to copy now. Being clear, careful and present is not.',
      move: 'Finish your next job by explaining what you did in two plain sentences.' },
    exercises: [
      learn('Skill gets you in, trust brings you back', 'Customers often cannot judge your work, so they judge what they can see. Did you turn up? Did you explain it? Did you leave it clean? Those small things bring the next job.'),
      pick('You find an extra problem halfway through. What do you do?', ['Stop, show them, and agree the cost first', 'Fix it and add it to the bill', 'Say nothing and finish', 'Fix it for free and do not mention it to them'], 'No surprises. Showing them the problem also shows them they can trust you.'),
      pick('Which explanation will help a customer most?', ['"This switch cuts the power if water gets in, so nobody gets a shock."', '"I fitted a 30 milliamp RCD to current regulations."', '"It is technical, but it is all good."', '"The app has the details."'], 'It says what it does for them, in words they already know.'),
      order('Put a good finish to a job in order.', ['Test that it works', 'Clean up', 'Show the customer and explain it', 'Check in a week later'], 'The call a week later takes two minutes. Almost nobody makes it, so people remember it.'),
    ] },

  // 4. Business
  'business-1': { title: 'What people really pay for', note: 'They were not buying bread. This changes everything about bread.',
    story: { who: 'Rosa', job: 'Café owner', beats: [
      'A chain opens across the road with cheaper coffee and an ordering app.',
      'Rosa asks AI how to compete. It says: cut prices and launch an app.',
      'She asks her regulars why they come. "You know my order." "I can sit here and work." She keeps her prices, adds a long table, and stays full.'],
      keep: ['She found out what her customers valued', 'She copied the chain', 'She made cheaper coffee than the chain could'],
      why: 'The AI gave the advice it would give any café. Rosa found out what was true for hers.',
      move: 'Ask one customer or colleague: "What would you miss if I stopped doing this?"' },
    exercises: [
      learn('They buy the result, not the product', 'People pay to solve a problem, save time, feel safe or feel good. If you know which one it is for you, you know what to protect. The best way to find out is to ask.'),
      sort('What is being sold, and why do people really buy it?', ['The product', 'The real reason'], [['A gym membership', 0], ['Feeling strong again after an injury', 1], ['A birthday cake', 0], ['Seeing her face when it comes out', 1]], 'The product is easy to copy. Understanding the reason is how you stay chosen.'),
      pick('Which question to a customer will teach you the most?', ['What made you choose us last time?', 'Would you buy this if we made it for you?', 'Do you like our logo?', 'How would you rate us out of 10?'], 'Ask about what people really did. Guesses about the future are usually too kind.'),
      pick('AI gives you a list of ideas for your shop. What makes one worth trying?', ['It fixes something your customers told you about', 'It is on every list you find', 'It sounds modern', 'A big brand does it'], 'Common ideas are common for everyone. Your customers\' own words are information only you have.'),
    ] },
  'business-2': { title: 'Hand over the paperwork', note: 'Give me the pile. Keep the people.',
    story: { who: 'Rosa', job: 'Café owner', beats: [
      'Rosa works until 11 every night on rotas, orders and emails.',
      'She tries AI on all of it at once. The rota puts someone on shift during their exam.',
      'She starts again with one job: supplier emails. It works, so she adds the next. The rota stays with her, because she knows her team.'],
      keep: ['She chose carefully what to hand over', 'She handed over everything except the cooking', 'She worked longer hours'],
      why: 'She sorted the work into what needs her and what does not. That is what running a business is.',
      move: 'List five tasks you repeat every week. Circle the one that needs you least.' },
    exercises: [
      learn('Start with one boring job', 'Pick a task you repeat often, where a mistake is easy to spot and cheap to fix. Get that one working before you add another. Keep the work where knowing people matters.'),
      sort('Rosa\'s list: which should she hand over first?', ['Hand over early', 'Keep for now'], [['Sorting receipts by month', 0], ['Telling someone they did not get the job', 1], ['Drafting replies about opening hours', 0], ['Setting pay', 1]], 'Repeated and low-risk goes first. Anything that changes someone\'s life stays with a person.'),
      order('Put a safe handover in order.', ['Write down how you do the task now', 'Let AI do it while you check every one', 'Fix the instructions where it slips', 'Check only a few each week'], 'Writing it down first is half the work, and it is useful even if you never automate it.'),
      pick('AI drafts replies to your customer reviews. What is the right setup?', ['It drafts, you read and send', 'It replies to everyone at once', 'It only replies to the good ones', 'It writes new reviews too'], 'Your name is on every reply. Fake reviews are dishonest, and in many places they are illegal.'),
    ] },
  'business-3': { title: 'Numbers you can stand on', note: 'My chart was beautiful. The number in it was not a number.',
    story: { who: 'Rosa', job: 'Café owner', beats: [
      'Rosa wonders if she should open on Sundays.',
      'AI says Sundays would add 20% profit. It has used sales, and left out wages.',
      'She adds the wages, the power and her own day off. It would lose money. She rents the space to a book club instead.'],
      keep: ['She checked what the number left out', 'She was good at mental arithmetic and spotted the error', 'She trusted her first feeling'],
      why: 'The sum was right for the wrong question. She knew which costs were missing.',
      move: 'Find one number you rely on at work. Ask where it comes from and what it leaves out.' },
    exercises: [
      learn('Ask what is missing', 'AI can do a sum quickly and still leave out something important. Before you act on a number, ask three things: where did it come from, what does it leave out, and does it make sense against something I know?'),
      spot('A stall sold 100 cakes at 3 each. Ingredients cost 120 and the pitch cost 50. Tap the wrong line.', ['Sales were 300.', 'Ingredients cost 120.', 'The pitch cost 50.', 'Profit was 180.'], 3, '300 - 120 - 50 = 130. The answer of 180 forgot the pitch.'),
      pick('Sales went up 50% last week. What do you ask first?', ['Fifty per cent of what?', 'How do we do it again?', 'Who should get the credit?', 'Can we put it in an advert?'], 'From 2 to 3 is also 50%. Always look for the real number behind a percentage.'),
      pick('AI says a new product "will definitely sell". What is the cheapest way to find out?', ['Offer a small batch to real customers', 'Order a thousand', 'Ask the AI how sure it is, as a percentage', 'Ask your family'], 'A small real test beats any prediction, and being wrong costs very little.'),
    ] },
  'business-4': { title: 'Stand out when anyone can make anything', note: 'I wrote 40 adverts. They were all the same advert.',
    story: { who: 'Rosa', job: 'Café owner', beats: [
      'Every café in town now posts the same glossy AI pictures and cheerful captions.',
      'Rosa\'s AI offers "Start your day with a smile and a delicious cup!"',
      'She posts a shaky photo of the 6am dough and the words "Second attempt. First one is in the bin." It is her most shared post ever.'],
      keep: ['She showed something true that was only hers', 'She posted more often', 'She used a better picture tool than the other cafés'],
      why: 'Polished is now easy, so it is also forgettable. True and specific still stands out.',
      move: 'Post or tell someone one true, specific detail about your work that only you could know.' },
    exercises: [
      learn('Specific beats polished', 'AI tends to write what is most typical, so everyone who uses it the same way sounds alike. Give it the details only you have, or write the key line yourself.'),
      pick('Which line could only come from one business?', ['"Mended by Joe, who still has his father\'s hammer."', '"Quality you can trust."', '"We put our customers first, today and every single day."', '"Your one-stop shop."'], 'If a competitor could use the same line, it says nothing about you.'),
      spot('Tap the part of this advert that says nothing.', ['Bikes fixed while you wait.', 'We are passionate about excellence.', 'Most repairs take 20 minutes.', 'Behind the station, blue door.'], 1, 'Every business says it. The other lines help someone decide and find you.'),
      sort('Which jobs suit AI, and which should carry your voice?', ['AI can draft', 'Say it yourself'], [['Resizing text for three websites', 0], ['Why you started the business', 1], ['A list of opening hours', 0], ['A sorry to a loyal customer', 1]], 'Save your own words for the moments where people want to hear from you.'),
    ] },

  // 5. How to use AI
  'asking-4': { title: 'One real task, start to finish', note: 'You gave me a job, not a wish. It went much better.',
    story: { who: 'Kofi', job: 'Football coach', beats: [
      'Kofi has to write to 30 parents about a trip. It usually takes him all evening.',
      'His first try with AI is vague, and the letter comes back stiff and missing the pick-up time.',
      'He adds the facts, pastes in an old letter he liked, and asks what a worried parent would still want to know. It finds one gap. He is done in 25 minutes.'],
      keep: ['He knew what a good letter needed and steered it there', 'He used a secret prompt', 'He sent the first version, because it was good enough'],
      why: 'There was no magic wording. He knew his readers, and he kept going until it was right for them.',
      move: 'Do one real task with AI today, start to finish. Time it, and note what you had to fix.' },
    exercises: [
      learn('The four-step habit', 'Brief it, read it, steer it, check it. Brief: task, background, reader and format. Read it like a stranger. Steer it with exact changes. Check the facts, then put your name on it. This works in any AI tool.'),
      order('Put the habit in order.', ['Brief it with the facts and the reader', 'Read the draft like a stranger', 'Steer it with exact changes', 'Check the facts and own it'], 'Most people stop after the first step. The other three are where the quality comes from.'),
      pick('Which question gets AI to improve your work and not simply praise it?', ['"What would a worried parent still ask?"', '"Is this good?"', '"Do you like it?"', '"Can you make it amazing and much more professional?"'], 'AI tends to agree with you. Give it a specific reader with a specific worry.'),
      pick('It takes longer to fix the AI\'s draft than to write it yourself. What does that tell you?', ['This task is better done by hand, for now', 'You must pay for a better AI', 'You should lower your standards and move on faster', 'AI is useless'], 'Knowing when not to use it is part of using it well. Try again in a few months, because tools change.'),
    ] },

  // 7. Jobs that are hard to replace
  'safe-1': { title: 'Three signs a job is hard to replace', note: 'Be there, be trusted, be responsible. I am, at best, near by.',
    story: { who: 'Walt', job: 'Funeral director', beats: [
      'A daughter arrives to plan her father\'s funeral. She cannot decide anything.',
      'A website could build her a package in four clicks.',
      'Walt makes tea and asks what her father was like. By the end they have chosen the music together. He will be there on the day, and he will answer for all of it.'],
      keep: ['He was present, trusted and responsible', 'He offered a cheaper package than the website', 'He knew more music'],
      why: 'All three signs are here: he has to be there, she has to trust him, and he answers for it.',
      move: 'Score your own job from 0 to 3: presence, trust, responsibility. Which one could you grow?' },
    exercises: [
      learn('Presence, trust, responsibility', 'No job is guaranteed to be safe. But work is harder to replace when someone has to be there in person, when people need to trust who does it, and when someone must answer for the result. The more of these a job has, the better.'),
      sort('Does this task have at least one of the three signs?', ['Hard to replace', 'Easier to replace'], [['Calming a child before an operation', 0], ['Copying names between two lists', 1], ['Signing off that a bridge is safe', 0], ['Writing a standard product blurb', 1]], 'The first and third need presence, trust or someone who can be held responsible. The others only need the right words in the right place.'),
      pick('Two people have the same job title. Who is harder to replace?', ['The one clients ask for by name', 'The one who types fastest', 'The one with the longest job title and most training', 'The one who never uses AI'], 'Titles do not protect you. The mix of tasks you do, and who relies on you for them, matters more.'),
      pick('A headline says "AI cannot do THIS job". How should you read it?', ['Ask which tasks it means, and for how long', 'Quit and train for it today', 'Believe it if an expert on television said it', 'Ignore all news about jobs'], 'Nobody can see that far ahead. Looking at tasks tells you more than a headline.'),
    ] },
  'safe-2': { title: 'Read the forecasts calmly', note: '"Exposed" does not mean "gone". I also felt better after reading that.',
    story: { who: 'Walt', job: 'Funeral director', beats: [
      'Walt\'s nephew sees a headline: "One in four jobs exposed to AI". He wants to drop out of his course.',
      'He asks a chatbot, and it agrees that things look serious.',
      'Walt finds the report with him. It says most of those jobs will change, not vanish. The nephew stays, and picks modules with more people work.'],
      keep: ['He went to the source before deciding', 'He stayed positive', 'He told his nephew not to worry about headlines'],
      why: 'The headline was true and still misleading. Reading the source changed the decision.',
      move: 'Find one scary headline about AI and jobs. Look for the report behind it.' },
    exercises: [
      learn('Exposed does not mean replaced', 'The International Labour Organization found in 2025 that about 1 in 4 workers worldwide are in a job with some exposure to generative AI. Only about 3% are in the most exposed group. Because people are still needed, it expects most of these jobs to change and not to disappear.', ['International Labour Organization', 'https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure']),
      pick('What does "exposed to AI" mean in that report?', ['AI could do or change some of the tasks', 'The job will be gone within the next five years', 'The workers are using AI already', 'The job is dangerous'], 'Exposure is about tasks. It does not say how many people will lose their jobs.'),
      sort('Useful evidence, or weak evidence?', ['Useful', 'Weak'], [['A labour office forecast with its method', 0], ['A chatbot saying it is fairly sure', 1], ['Job adverts in your own area this month', 0], ['One viral post by someone selling a course', 1]], 'Ask who made it, how they know, and what they are selling.'),
      pick('Which group does the same report find most exposed?', ['Clerical and office support work', 'Building work', 'Cleaning', 'Farming'], 'Much of that work is information on a screen. If it is your work, the Office path is made for you.'),
    ] },
  'safe-3': { title: 'Where work is growing', note: 'Turbines, nurses, wires. Notice how few of these are me.',
    story: { who: 'Walt', job: 'Funeral director', beats: [
      'Walt\'s niece has worked on a supermarket till for six years. The third self-checkout has just arrived.',
      'A careers bot suggests ten jobs. Eight are other tills and call centres.',
      'Walt asks what she is good at. "Old people like me." She tries one shift a week as a care assistant. In a year she is training as a nurse.'],
      keep: ['She moved a skill she already had to where work is growing', 'She waited for the shop to decide what would happen to her', 'She applied for all ten jobs'],
      why: 'She did not start from zero. Being patient with people was the hard part, and she already had it.',
      move: 'Name one thing people thank you for. Search for two growing jobs that need it.' },
    exercises: [
      learn('What the growing jobs share', 'US forecasts for 2024 to 2034 show strong growth for wind turbine technicians (about 50%) and nurse practitioners (about 40%). Cashier jobs are expected to fall by about 10%. Look at what the growing ones have in common: physical places, care for people, and real responsibility.', ['US Bureau of Labor Statistics', 'https://www.bls.gov/news.release/ecopro.htm']),
      pick('A job is growing by 50%. What else should you check?', ['How many jobs that is, and if any are near you', 'If it sounds impressive when you tell people about it', 'Nothing, 50% is enough', 'If your friends do it'], 'Turbine technician is a small job, so 50% is only about 7,000 new places in the whole US. Look at both numbers.'),
      sort('Which skills move well from a shop till to a care job?', ['Moves with you', 'Stays behind'], [['Staying calm with upset people', 0], ['Knowing the till codes', 1], ['Turning up on time, every time', 0], ['Where the tinned soup goes', 1]], 'You are carrying more than you think. Skills with people and reliability travel to almost any job.'),
      order('You are curious about a new job. Put the cheapest steps first.', ['Read three real adverts for it', 'Talk to someone who does it', 'Try it for a day or a shift', 'Sign up for the training'], 'Each step costs a little more, and could save you from paying for the next one.'),
    ] },
  'safe-4': { title: 'Move your own job', note: 'Same job. Fewer lists, more people. I got the lists.',
    story: { who: 'Walt', job: 'Funeral director', beats: [
      'Walt\'s office manager, June, fears she is next. Forms are most of her day.',
      'New software can fill in most of those forms.',
      'June asks to be the one who checks it, and offers to sit with families while they decide. Within months, families are asking for June.'],
      keep: ['She walked toward the work that needed a person', 'She hid how fast the software was', 'She learned to fill in forms faster than before'],
      why: 'She did not wait for someone to redesign her job. She suggested the new version herself.',
      move: 'Ask to take on one task this month that has more people, judgement or responsibility in it.' },
    exercises: [
      learn('You can move without leaving', 'Changing career is not the only way. You can shift the mix inside the job you have: hand over the repeated tasks, take on more of the work that needs a person, and be the one who checks the machine.'),
      pick('Your team is getting an AI tool. Which offer puts you in the strongest place?', ['"I will test it and show the team where it slips."', '"I will wait until everyone else has used it first."', '"I would rather not touch it."', '"I will let it do all of my work."'], 'The person who knows where it fails becomes the person everyone asks.'),
      sort('Moving toward the hard-to-replace part, or away from it?', ['Toward', 'Away'], [['Meeting the client yourself', 0], ['Doing more of the same form', 1], ['Training the new starter', 0], ['Skipping meetings to type faster', 1]], 'Being quick at a task a machine can do is a race you do not want to run.'),
      pick('How should you suggest it to your manager?', ['"This saves us four hours. I would like to use two of them on client visits."', '"AI could do my job."', '"I want something more interesting."', '"Everyone else is doing it."'], 'It shows what they gain and what you will do with the time. That is easy to say yes to.'),
    ] },

  // 8. Care and people work
  'care-1': { title: 'The part that is care', note: 'I can remind him to eat. I cannot make him want to.',
    story: { who: 'Ines', job: 'Community nurse', beats: [
      'Ines visits Mr Bell, 84. His health app shows green for everything.',
      'It reports: medicine taken, steps normal, no action needed.',
      'She sees two plates in the sink, both from last week. He has stopped cooking since his wife died. She sits down and stays a little longer.'],
      keep: ['She saw the person, not only the readings', 'She had a better app than the other nurses', 'She visited faster'],
      why: 'Every number was right and he was not fine. She noticed because she was in the room and she cared.',
      move: 'Check in on someone today. Ask, then wait for the second answer.' },
    exercises: [
      learn('Tasks can be copied, care is between people', 'Reminders, charts and schedules can be automated. Feeling safe with someone cannot. In care, teaching and support work, the relationship is part of what helps, not an extra.'),
      sort('Which could a device do, and which needs a person?', ['A device can help', 'Needs a person'], [['Remind someone to take a tablet', 0], ['Notice he has stopped laughing', 1], ['Record a temperature', 0], ['Sit with someone who is scared', 1]], 'Let devices do the counting, so people have more time for the rest.'),
      pick('A family wants a robot companion so that nobody has to visit. What is the best advice?', ['It could help between visits, but not replace them', 'It is perfect, because it never gets tired or bored', 'Never allow any technology', 'Buy two'], 'Technology can fill a gap. It should not become the reason nobody comes.'),
      pick('Which note would help the next carer most?', ['"Ate half. Quiet since his brother\'s call. Likes the radio on."', '"All fine."', '"Patient was difficult."', '"See app."'], 'It tells them what happened, why it might be, and what helps.'),
    ] },
  'care-2': { title: 'Less typing, more looking', note: 'I wrote "no pain". She had pointed at her knee. I cannot see pointing.',
    story: { who: 'Ines', job: 'Community nurse', beats: [
      'Ines used to write notes until late. Now an approved AI tool drafts them from the visit.',
      'Today it writes "no pain reported". The patient never said the word. She pointed.',
      'Ines had looked up from the screen, so she saw it. She corrects the note, and the knee gets treated.'],
      keep: ['She used the saved time to look at the patient', 'She typed much faster than the tool could manage', 'She trusted the note'],
      why: 'The tool freed her eyes. What her eyes saw is what helped.',
      move: 'In one conversation today, put the screen away and look up the whole time.' },
    exercises: [
      learn('Give the time back to people', 'AI can draft notes, letters and plans. Two rules: only use tools your workplace has approved, because health details are private, and read every line, because a wrong note can follow someone for years.'),
      spot('The patient said: "The left knee hurts at night. No allergies." Tap the mistake.', ['Pain in the right knee.', 'Worse at night.', 'No known allergies.', 'Follow-up needed.'], 0, 'Left became right. Sides, doses, names and the word "not" are the first things to check.'),
      pick('Your approved tool is down. A free chatbot could write the note. What do you do?', ['Write it yourself', 'Paste it in without the surname', 'Use it this once', 'Ask the patient if they mind the internet'], 'Health details can identify someone even without a name. Slow and private is right here.'),
      pick('A tool saves you 30 minutes a day. Which use makes you hardest to replace?', ['Time with the people who need the most', 'Writing longer notes', 'Fitting in more forms so that nothing is missed', 'Checking your phone'], 'The time only becomes valuable when it goes to the part that needs you.'),
    ] },
  'care-3': { title: 'Say the hard thing kindly', note: 'I wrote a perfect paragraph. She needed five words and a chair.',
    story: { who: 'Ines', job: 'Community nurse', beats: [
      'Ines has to tell a family that their mother can no longer live alone.',
      'AI gives her a clear, polite script of 200 words.',
      'She reads it once to prepare, then leaves it in the car. She says, "I am worried about her at night," and stops talking. The son says, "So are we."'],
      keep: ['She prepared, then listened instead of reciting', 'She read the script well and did not leave anything out', 'She sent it by email'],
      why: 'The script helped her get ready. The conversation worked because she left room for them.',
      move: 'Think of one hard conversation you are avoiding. Practise your first sentence out loud.' },
    exercises: [
      learn('Rehearse with AI, speak as yourself', 'AI is a good practice partner. Ask it to play the worried parent or the angry customer, and try your first sentence. Then go in without the script. Say it simply, stop, and listen.'),
      order('Put a hard conversation in order.', ['Find a quiet place and enough time', 'Say the main thing in one plain sentence', 'Stop and let them react', 'Agree one next step together'], 'People stop taking things in after bad news. Say it simply, then leave space.'),
      pick('Someone starts to cry. What helps most?', ['Stay, and give them a moment', 'Explain the reasons again', 'Say it could be worse', 'Leave to give them privacy straight away'], 'You do not have to fix it. Staying calm and present is already helping.'),
      pick('How would you ask AI to help you rehearse?', ['"Play a father who is upset with me. Do not make it easy."', '"Write me a sad speech."', '"Tell me I will do well."', '"Have the conversation for me and tell me how it went, please."'], 'A practice partner that pushes back prepares you. Praise does not.'),
    ] },

  // 9. Office work
  'office-1': { title: 'From doing it to directing it', note: 'I made the report. You knew it was the wrong report.',
    story: { who: 'Theo', job: 'Accounts assistant', beats: [
      'Theo spends two days every month building the same report.',
      'AI can now build it in a minute. It looks great, and it counts one refund twice.',
      'Theo finds the double refund and writes a five-point check for every month. He now runs reporting for three teams.'],
      keep: ['He knew what a correct report looked like', 'He built it by hand to be safe', 'He was the only one in the office with the password'],
      why: 'Making the report is cheap now. Knowing if it is right is not.',
      move: 'Write a five-point check for one document you make often.' },
    exercises: [
      learn('Your knowledge moves up a level', 'Office support is among the work most exposed to AI, because so much of it is text and numbers on a screen. So use what you know differently. You know what good looks like, what usually goes wrong, and who needs what. That is how you direct the work.'),
      sort('Doing the work, or directing it?', ['Doing', 'Directing'], [['Copying totals into a table', 0], ['Deciding which totals matter', 1], ['Formatting the slides', 0], ['Spotting that one number looks odd', 1]], 'The left side is getting faster and cheaper. Spend more of your week on the right.'),
      order('You are handing a monthly report to AI. Put the steps in order.', ['Write down what a correct one looks like', 'Run it on last month, where you know the answer', 'Compare the two and fix the differences', 'Use it for this month, with your checks'], 'Last month is a free test. You already know the right answer.'),
      pick('Which sentence on your CV shows directing?', ['"Set up checks that caught 12 invoice errors in a quarter."', '"Good at Excel."', '"Typed 80 words per minute."', '"Hard-working team player."'], 'It shows judgement and a result. Speed at typing no longer says much.'),
    ] },
  'office-2': { title: 'After the meeting', note: 'I wrote down who said "someone should". Nobody is called Someone.',
    story: { who: 'Theo', job: 'Accounts assistant', beats: [
      'AI now takes the minutes. Theo used to do that, and he wonders what is left for him.',
      'The summary is neat: "The team will look into late payments."',
      'Theo asks, "Who, by when?" There is a silence. He gets a name and a date, and calls that person on Thursday. It gets done for the first time in a year.'],
      keep: ['He made sure something happened', 'He wrote better and longer minutes than the AI', 'He spoke the most'],
      why: 'Minutes record what was said. Theo turned it into something that was done.',
      move: 'End your next meeting with one question: "Who does what, by when?"' },
    exercises: [
      learn('Be the one who gets it over the line', 'AI can record, summarise and remind. It cannot get a busy person to agree, notice that two teams are avoiding each other, or call in a favour. The follow-up is where the value is.'),
      spot('Tap the action that nobody will do.', ['Ana sends the price list by Tuesday.', 'Someone should look at the website.', 'Raj books the room today.', 'Li calls the supplier on Friday.'], 1, 'No name and no date means it will not happen. Fix that before people leave the room.'),
      pick('A colleague has not replied to three AI reminders. What works better?', ['Go over or call, and ask what is in the way', 'Send a fourth reminder with a clearer subject line', 'Copy in their manager', 'Do it for them quietly'], 'There is usually a reason. A two-minute talk finds it faster than another reminder.'),
      pick('The AI summary leaves out a tense moment between two teams. What do you do?', ['Talk to each of them quietly', 'Add it to the minutes for everyone', 'Ignore it, it is not in the notes', 'Ask AI who was right'], 'Some of the most important things in a meeting should never go in the notes. A person has to handle them.'),
    ] },
  'office-3': { title: 'Know why, not just how', note: 'I followed the process. The process was from 2009.',
    story: { who: 'Theo', job: 'Accounts assistant', beats: [
      'Every invoice over 500 needs three signatures. Nobody remembers why.',
      'The company asks AI to speed it up. It chases the three signatures faster.',
      'Theo asks around. The rule was for a supplier who left long ago. He suggests one signature, with a monthly check. Finance says yes, and asks what else he has noticed.'],
      keep: ['He asked why the step was there at all', 'He chased the signatures faster than anyone else', 'He quietly skipped the rule'],
      why: 'AI made a pointless step quicker. Theo asked if it was needed.',
      move: 'Pick one step at work that annoys everyone. Find out who started it, and why.' },
    exercises: [
      learn('Fast nonsense is still nonsense', 'AI will happily speed up a step that should not exist. People who understand why things are done a certain way can spot what to keep, what to change and what to drop. So ask why, politely and often.'),
      order('You think a rule is out of date. Put the steps in order.', ['Find out why it was made', 'Check if that reason still exists', 'Suggest a simpler way that keeps things safe', 'Try it for a month and look at the results'], 'Sometimes the old reason is still a good one. Check before you change it.'),
      pick('Which question is the most useful in a meeting about a new AI tool?', ['"What problem are we solving?"', '"How many features does it have?"', '"Is it the newest one?"', '"What do other companies use?"'], 'If nobody can answer it, you may have just saved everyone a lot of money.'),
      sort('Is this knowing how, or knowing why?', ['Knowing how', 'Knowing why'], [['Which button exports the file', 0], ['Which client needs it before Friday, and what happens if they don\'t get it', 1], ['Which form to use', 0], ['What the form protects people from', 1]], 'The "how" can be looked up. The "why" is in people\'s heads, so go and collect it.'),
    ] },

  // 10. Your own plan
  'plan-1': { title: 'Map your week', note: 'You did 23 different things this week. I counted. I was impressed.',
    story: { who: 'Nell', job: 'Library assistant', beats: [
      'Nell reads that AI will replace libraries. She cannot sleep.',
      'She asks a chatbot if she should worry. It gives a long, balanced answer that changes nothing.',
      'She writes down everything she does in a week: 23 tasks. AI could do 6 of them. Her favourite, helping people fill in job applications, is not one of the 6.'],
      keep: ['She looked at her real tasks, not a headline', 'She stopped reading the news', 'She found a new job that is 100% safe from AI'],
      why: 'A list turned a fear into something she could work with.',
      move: 'Write down everything you do at work or school for one day. Mark each one: AI could do it, AI could help, or needs me.' },
    exercises: [
      learn('Start with a list, not a worry', 'Write down your tasks for a week. Mark each one: AI could do it, AI could help, or it needs me. Now you can see what to hand over, what to speed up, and what to grow.'),
      sort('Sort some of Nell\'s tasks.', ['AI could do or help a lot', 'Needs Nell'], [['Sorting returned books by number', 0], ['Helping a shy teenager find the right book', 1], ['Writing the events list', 0], ['Calming an argument at the computers', 1]], 'Both kinds are in almost every job. The balance is what you can change.'),
      pick('Which task would you hand over first?', ['One you repeat, dislike, and can easily check', 'The one your boss notices and talks about the most', 'The hardest one', 'The one you enjoy'], 'It is the safest place to start, and you feel the benefit straight away.'),
      pick('Most of your list says "AI could do it". What now?', ['Good to know early. Pick one "needs me" task to grow', 'Hide the list', 'Give up', 'Wait for your boss to notice'], 'The list is where you are now, not where you will end up. You have found out before you had to.'),
    ] },
  'plan-2': { title: 'Pick one skill', note: 'You picked one thing. I would have picked all of them and finished none.',
    story: { who: 'Nell', job: 'Library assistant', beats: [
      'Nell wants to learn coding, design, Spanish and AI, all by summer.',
      'AI makes her a study plan of 14 hours a week. She lasts four days.',
      'She picks one thing: teaching people to use AI for job applications. She already does half of it. She gives it 20 minutes a day.'],
      keep: ['She built on something she was already good at', 'She studied 14 hours a week', 'She learned four things at once to save some time'],
      why: 'The plan was perfect for somebody with no life. She chose one that fits hers.',
      move: 'Finish this sentence: "In 90 days I want to be the person people ask about ____."' },
    exercises: [
      learn('Close, useful and wanted', 'A good next skill is close to something you already do, useful to someone right now, and hard to hand over. It does not have to be technical. "Explains things well" is a skill people pay for.'),
      pick('Nell is good with nervous people. Which next skill fits best?', ['Teaching beginners to use new tools', 'Advanced statistics', 'Typing faster', 'Whatever is trending online this week'], 'It adds to a strength she already has, and people need it now.'),
      pick('How do you find out if a skill is wanted near you?', ['See if it comes up in local job adverts', 'Ask a chatbot what is popular this year', 'Count videos about it', 'Assume it is'], 'Adverts are written by people with money to spend. Read ten and note which words repeat.'),
      sort('Is this goal clear enough to act on?', ['Clear', 'Too vague'], [['Run one free class by 1 June', 0], ['Get better at AI', 1], ['Ask three clients for feedback this week', 0], ['Be more creative', 1]], 'You should be able to say on a certain day: yes, I did it, or no, I did not.'),
    ] },
  'plan-3': { title: 'Show your proof', note: 'Saying you are good is a claim. A before and after is a reason.',
    story: { who: 'Nell', job: 'Library assistant', beats: [
      'Nell applies for a new job: digital skills trainer. Eighty people do.',
      'Most send flawless AI-written letters. They all sound alike.',
      'Nell writes four plain lines and links to a page: 31 people helped, 9 found work, and a note from one of them. She is the first person they call.'],
      keep: ['She showed what she had done for real people', 'She wrote the longest and most polished letter', 'She hid her library job'],
      why: 'When everyone\'s words are perfect, evidence is what stands out.',
      move: 'Save one piece of proof today: a photo, a thank-you message, or a before and after.' },
    exercises: [
      learn('Proof beats polish', 'Anyone can produce a perfect letter now, so letters say less than they used to. Collect proof as you go: what the problem was, what you did, and what changed. Three small, real examples are plenty.'),
      order('Put a short proof story in order.', ['The problem someone had', 'What you did about it', 'What changed', 'What you would do better next time'], 'The last line shows you are still learning, which is what employers are hoping for.'),
      pick('Which line is the strongest proof?', ['"Cut missed appointments from 12 to 4 a week with a reminder call."', '"Excellent communication skills."', '"Passionate about helping people, with excellent attention to detail."', '"Expert in 14 AI tools."'], 'A number, an action and a result. The others could be said by anyone.'),
      pick('Can you use AI for a job application?', ['Yes, to tighten it, with your own true examples', 'Yes, let it invent some experience', 'No, never', 'Yes, send the first draft to every job you can find'], 'Help with wording is normally fine, but check the employer\'s rules. Made-up experience is a lie, and it comes out in the interview.'),
    ] },
  'plan-4': { title: 'Your next 30 days', note: 'Final note: you never needed me to be right. You needed to check.',
    story: { who: 'Nell', job: 'Library assistant', beats: [
      'It is Nell\'s first week as a trainer. A man says, "I am 58. It is too late for me."',
      'The training software suggests module 1: What is AI?',
      'Nell closes the laptop and asks what his job was. "Lift repair, 40 years." She says, "Then you know more about finding faults than any AI. Let\'s start there."'],
      keep: ['She started from what he already knew', 'She followed the module', 'She told him that his age does not matter at all'],
      why: 'She has gone from being afraid of the change to helping someone else through it.',
      move: 'Write your 30-day plan: one task to hand over, one skill to grow, one person to help. Tell someone about it.' },
    exercises: [
      learn('One, one, one', 'Keep your plan small enough to finish. In the next 30 days: hand over one task, grow one skill, and help one person with what you have learned. Then make a new list, because the tools will have changed by then.'),
      order('Put your first month in order.', ['Week 1: list your tasks and choose one to hand over', 'Week 2: get it working, with checks', 'Week 3: use the saved time on your one skill', 'Week 4: show someone, and save the proof'], 'The time you save in week 2 pays for the learning in week 3.'),
      pick('You miss a whole week. What is the best next step?', ['Do ten minutes today', 'Start again from week 1', 'Do three weeks in one weekend', 'Decide you are not that kind of person'], 'Everyone misses a week. Those who get somewhere are the ones who come back.'),
      pick('Why is helping someone else part of the plan?', ['Teaching shows you what you really understand', 'It looks good online', 'It makes you feel superior to the people you help', 'So they will owe you'], 'And people remember who helped them. That is trust, and trust is hard to replace.'),
    ] },
}

const old = new Map(coreUnits.flatMap(u => u.lessons).map(l => [l.id, l]))
const make = (id: string): Lesson => old.get(id) ?? { id, title: added[id].title, exercises: added[id].exercises }
const path = (id: string, name: string, about: string, guide: string, ids: string[]): Path => ({ id, name, about, guide, lessons: ids.map(make) })
const run = (id: string, n: number) => Array.from({ length: n }, (_, i) => `${id}-${i + 1}`)

/** The course, from the big picture to the learner's own plan. `guide` is the person on stage. */
export const paths: Path[] = [
  path('start', 'What AI is changing', 'How it works, where it slips, and why jobs change one task at a time.', 'Priya', run('basics', 3)),
  path('human', 'What only you bring', 'Noticing, deciding, earning trust and learning on purpose.', 'Marcus', run('human', 4)),
  path('labor', 'Hands-on work', 'Trades, repair and site work, and why real places are hard to copy.', 'Dina', run('labor', 4)),
  path('business', 'Business', 'Find what people pay for, hand over the paperwork, and stand out.', 'Rosa', run('business', 4)),
  path('asking', 'How to use AI', 'Brief it, read it, steer it, check it.', 'Kofi', run('asking', 4)),
  path('checking', 'Catch its mistakes', 'What to check first, how to test for fairness, and owning the result.', 'Marta', run('checking', 3)),
  path('safe', 'Jobs that are hard to replace', 'The three signs to look for, and where work is growing.', 'Walt', run('safe', 4)),
  path('care', 'Care and people work', 'Use the tools, and give the time back to people.', 'Ines', run('care', 3)),
  path('office', 'Office work', 'The most exposed kind of work, and how to move up a level.', 'Theo', run('office', 3)),
  path('plan', 'Your own plan', 'Map your week, pick one skill, collect proof, and start.', 'Nell', run('plan', 4)),
]
