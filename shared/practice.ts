import type { Exercise } from './types.ts'

/*
 * The hands-on half of every lesson: first match or build, then type or write.
 * Kept apart from the lessons so the mix of question types is easy to see and change.
 */
export type Practice = Extract<Exercise, { type: 'match' | 'build' | 'type' | 'write' }>
const match = (q: string, pairs: [string, string][], why: string): Practice => ({ type: 'match', q, pairs, why })
/** Tiles are split on "/". */
const build = (q: string, words: string, extra: string, why: string): Practice => ({ type: 'build', q, words: words.split('/'), extra: extra.split('/'), why })
/** The gap is written as ___. */
const type = (q: string, line: string, answers: string, why: string): Practice => { const [before, after] = line.split('___'); return { type: 'type', q, before, after, answers: answers.split('/'), why } }
const write = (q: string, needs: [string, RegExp][], sample: string, why: string): Practice => ({ type: 'write', q, needs, sample, why })

const NUMBER = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|half|hundred)\b/i
const TIME = /\b(now|today|tonight|tomorrow|(mon|tues|wednes|thurs|fri|satur|sun)day|morning|afternoon|evening|noon|weekend|week|weeks|month|months|hour|hours|minutes?|days?|daily|weekly)\b|\d ?(am|pm)\b/i
const ASK = /\?/
const SORRY = /\b(sorry|apolog\w+|my mistake|my fault|i was wrong|i got (this|that|it) wrong|i missed)\b/i
const I = /\b(i|i'll|i'm|i've|my|me|we|we'll|our)\b/i

export const practice: Record<string, [Practice, Practice]> = {
  // 1. What AI is changing
  'basics-1': [
    match('Match what you see to what is really going on.', [['It sounds sure', 'It writes fluently'], ['It gives a source', 'The source may not exist'], ['It answers instantly', 'It did not look anything up'], ['It says sorry', 'It is following a pattern']], 'Chatbots without a search tool answer from patterns. None of these signs prove that an answer is true.'),
    type('Finish the idea.', 'A chatbot writes by ___ what is likely to come next.', 'predicting/guessing/predict/guess', 'It predicts. That is why it can be fluent and wrong at the same time.')],
  'basics-2': [
    build('Build a good rule for a new task.', 'Test it/on small examples/before/you trust it/with real work', 'after/because it is clever', 'Its skills are uneven, so a small test on the exact task tells you more than its last success.'),
    write('Tomás wants to try AI on guest emails. Write him a short, safe way to test it.', [['Starts small, with a number', /\b(a few|small|some)\b|\d|\b(one|two|three|five|ten)\b/i], ['Has a person checking', /\b(check|read|review|compare|look (at|over)|approve)/i]], 'Try it on five old emails first. Compare its replies with the ones you really sent, and check every line before a guest sees anything.', 'Small, checked and with nothing at stake is how you find the edges.')],
  'basics-3': [
    match('Match each task to the best way to handle it.', [['Typing up the minutes', 'Hand it to AI, then check'], ['Calming an upset customer', 'Do it yourself'], ['Writing a tricky letter', 'Draft with AI, finish yourself'], ['Signing off the budget', 'Decide yourself, with AI\'s sums checked']], 'It is rarely all or nothing. Most jobs are a mix of these four.'),
    type('Finish the idea.', 'Do not ask "will AI take my job?" Ask which of my ___ it could take.', 'tasks/task/jobs to do', 'A job is a bundle of tasks. Some go, some stay, and you can choose which ones you grow.')],
  // 2. What only you bring
  'human-1': [
    match('Match what they say to what they may mean.', [['"It is fine."', 'Something is bothering them'], ['"No rush."', 'They would like it soon'], ['"Interesting idea."', 'They are not convinced'], ['"I am just asking."', 'They are worried']], 'You cannot be certain, so do not act on a guess. Ask one gentle question.'),
    write('A colleague says "I am fine" and closes their laptop hard. Write what you would say.', [['Asks a question', ASK], ['Mentions what you noticed, or offers help', /\b(notic|seem|look|sound|saw|help|here|talk|listen|happen|okay|ok|alright|all right|wrong|tough|rough|hard)/i]], 'That sounded like a rough call. Do you want to talk it through, or would some quiet help more?', 'You named what you noticed and left the choice with them.')],
  'human-2': [
    build('Build a decision people can respect.', 'We chose this/because/it protects/the people/with the least choice', 'the AI said so/to save time', 'A reason you can say out loud is what turns a pick into a judgement.'),
    write('Two guests both need the last seat. You choose the one with a hospital appointment. Tell the other guest.', [['Gives the reason', /\b(because|since|hospital|appointment|medical|reason|as (they|she|he|the))\b/i], ['Says what happens next for them', /\b(next|you will|you'll|i will|i'll|we will|we'll|book|call|soon|later|find|arrange|meanwhile)\b/i]], 'I gave the last seat to someone with a hospital appointment. I know that is hard on you. The next bus leaves at four and I have held a place for you.', 'Be honest about why, and never leave someone without a next step.')],
  'human-3': [
    build('Build a promise you can keep.', 'You will/hear from me/by Thursday/even if/it is not finished', 'probably/as soon as possible', 'It has a date and it holds even when things go wrong.'),
    type('Finish the idea.', 'People trust you when you do what you ___ you would do.', 'said/say/promised/told them', 'It sounds simple. Doing it for years is what nobody can copy.')],
  'human-4': [
    match('Match the skill to real practice.', [['Speaking up', 'Ask one question in each meeting'], ['Writing', 'Draft first, then get feedback'], ['Fixing things', 'Take apart something broken'], ['Teaching', 'Show a friend how to do it']], 'Practice means doing it, getting something wrong, and changing one thing.'),
    write('Pick a skill you want. Write one practice you will do this week.', [['Says when', TIME], ['Says what you will do', /\b(i will|i'll|i am going to|i'm going to|practi[cs]e|write|make|build|ask|try|learn|cook|read|call|teach|draw|fix|speak|record|show)\b/i]], 'On Thursday at 7pm I will write one page without AI, then ask it which part is unclear.', 'With a day and an action, it is a plan and not a wish.')],
  // 3. Hands-on work
  'labor-1': [
    match('Match the job to what makes it hard to automate.', [['Rewiring an old house', 'Every wall hides a surprise'], ['Pruning a tree', 'No two grow the same way'], ['Fixing a leak in a loft', 'It is tight, dark and awkward'], ['Moving a piano', 'Stairs, corners and teamwork']], 'Robots like places that stay the same. These never do.'),
    type('Finish the idea.', 'Robots do well where everything stays the ___.', 'same/still/identical', 'That is why factories got robots long before homes and building sites.')],
  'labor-2': [
    match('Match the clue to the question it should make you ask.', [['It only fails at night', 'What else is running then?'], ['It started last week', 'What changed last week?'], ['Two rooms are affected', 'What do they share?'], ['The new part failed too', 'Was the part ever the cause?']], 'A good question narrows the search faster than a new part.'),
    write('A customer says: "The lights flicker." Write two questions you would ask before touching anything.', [['Asks at least two questions', /\?[^]*\?/], ['Asks when, where or what changed', /\b(when|where|which|how (long|often)|what|since|start|chang|new)\b/i]], 'When does it happen, and is it every room or just one? Has anything new been plugged in lately?', 'When, where and what changed. These work on almost any fault.')],
  'labor-3': [
    write('Ask AI to write a quote. The job: paint two rooms, 450, start Monday.', [['The job', /\b(paint|decorat)\w*/i], ['The price', /450/], ['The start day', /\bmonday\b/i], ['What to leave out or how it should look', /\b(short|friendly|simple|polite|clear|only|don'?t|do not|no |sentence|lines?|list|words|format)/i]], 'Write a short, friendly quote. Job: paint two rooms. Price: 450. Start: Monday. Do not add any extra promises.', '"Do not add promises" is the line that saves you from free touch-ups for a year.'),
    build('Build the safety rule.', 'AI can help/with the paperwork/but/a qualified person/checks/the wiring', 'a photo app/skips', 'The van work is fine to share. The final word on safety is not.')],
  'labor-4': [
    match('Match the trade talk to words a customer understands.', [['The RCD tripped', 'The safety switch did its job'], ['It needs a new seal', 'A worn ring is letting water out'], ['The joist has gone', 'A floor beam is rotten'], ['We need first fix', 'Pipes and cables go in before plaster']], 'A customer who understands the job feels safe with the person doing it.'),
    write('You are running 40 minutes late. Write the text to your customer.', [['Says sorry', SORRY], ['Gives the new time or the delay', /\d|\b(forty|half an hour|hour)\b/i]], 'Hi, it is Dina. Sorry, my last job ran over and I will be 40 minutes late, so about 2:40. Is that still OK for you?', 'Early, honest and with a time. This is what gets you called back.')],
  // 4. Business
  'business-1': [
    match('Match the product to what people really buy.', [['A drill', 'A shelf on the wall'], ['A gym pass', 'Feeling stronger'], ['A birthday cake', 'A happy moment'], ['Insurance', 'Sleeping well']], 'Know the real reason, and you know what you must never cut.'),
    write('Write one question that finds out why a customer chose you.', [['It is a question', ASK], ['It is open, not yes or no', /\b(what|why|how|which|tell me)\b/i]], 'What was going on that day that made you come to us and not somewhere else?', 'Open questions get stories. Stories tell you what to protect.')],
  'business-2': [
    build('Build Rosa\'s rule for AI.', 'It drafts/I read/and then/I press send', 'it sends/nobody checks', 'The time saving is in the drafting. The trust is in the reading.'),
    type('Finish the idea.', 'Hand over a task where a mistake is easy to spot and ___ to fix.', 'cheap/easy/quick/simple', 'If a mistake would be expensive, that is not the place to start.')],
  'business-3': [
    match('Match the claim to the question it needs.', [['"Sales are up 50%"', 'Up from what?'], ['"Nine in ten love it"', 'How many people did you ask?'], ['"It pays for itself"', 'By when, and what is left out?'], ['"Our best month ever"', 'Did we make money, or only sell more?']], 'You do not need to be good at maths. You need one good question.'),
    type('Do the sum. 100 cakes sold at 3 each. Costs are 170 in total.', 'The stall made ___ in profit.', '130/£130/$130/€130/one hundred and thirty', '300 came in and 170 went out, so 130 is left. Always redo the sum that matters.')],
  'business-4': [
    build('Build a line only one café could say.', 'Rosa bakes/the cinnamon buns/her grandmother/sold from a cart', 'world-class/with passion/for everyone', 'Swap in another café\'s name. If the line still works, it is too general.'),
    write('Write one line for a business you know. Use a true detail nobody else could claim.', [['Has a real detail: a name, number or place', /\d|[a-z,'"] [A-Z][a-z]+|\b(grand|father|mother|years?|street|corner|since|hand|family|every)\w*/], ['Avoids empty words', /^(?![^]*\b(best|quality|passion|world-class|amazing|leading|solutions?|unique|excellen\w+)\b)[^]*\w/i]], 'Mended by Joe on Mill Street, who still uses his father\'s hammer.', 'Details are hard to fake, so people believe them.')],
  // 5. How to use AI
  'asking-1': [
    match('Match each part of a good request to an example.', [['Task', 'Write a thank-you note'], ['Background', 'She fixed our boiler on a Sunday'], ['Reader', 'A plumber who hates fuss'], ['Format', 'Three short sentences']], 'Task, background, reader, format. Leave one out and AI will guess it.'),
    write('Your turn. Ask AI for an email that moves Saturday\'s training to 9am, for the parents of 8-year-olds.', [['The task: email or message', /\b(email|e-mail|message|note|text|write)\b/i], ['The facts: Saturday and 9', /(?=[^]*saturday)(?=[^]*(\b9|nine))/i], ['Who it is for', /\b(parents?|famil\w+|mums?|moms?|dads?)\b/i], ['How it should look', /\b(short|brief|friendly|simple|clear|warm|polite|sentences?|words|lines?|bullet|subject|tone|under)\b/i]], 'Write a short, friendly email to the parents of my under-8s football team. Saturday\'s training moves to 9am, same pitch. Four sentences, new time in the first one.', 'That is a full brief: task, facts, reader and format.')],
  'asking-2': [
    match('Match the vague note to a useful one.', [['Make it better', 'Cut it to 50 words'], ['More fun', 'Open with the dog story'], ['Less formal', 'Write it as you would say it'], ['It is too much', 'Keep only points one and two']], 'Say what to change, not how you feel about it.'),
    write('AI wrote: "We hereby inform valued patrons of our closure." Tell it how to fix this.', [['Says what to change', /\b(cut|remove|drop|replace|change|use|say|write|rewrite|make|shorter|simpler|avoid|without|no )/i], ['Gives the style: an example, reader or tone', /\b(like|as if|friendly|plain|simple|warm|casual|neighbou?r|friend|everyday|customers?|normal|short\w*|human)\b|"/i]], 'Rewrite it as you would tell a neighbour. Cut "hereby" and "patrons". Something like: "We are closed on Monday. See you Tuesday!"', 'One exact change and one example does more than ten adjectives.')],
  'asking-3': [
    type('Take out the private part.', 'Do not paste: "Mr Ali in room 6 has diabetes." Paste: "A ___ has diabetes."', 'resident/patient/person/client/man/guest', 'Without the name and room it is much safer, but follow your workplace rules first.'),
    build('Build a request that lets you steer early.', 'First/show me/a plan/and wait/for my OK', 'write everything/as fast as you can', 'Changing a plan takes a minute. Changing ten pages takes an evening.')],
  'asking-4': [
    match('Match the step to what you do.', [['Brief it', 'Give the task, facts and reader'], ['Read it', 'Look at it like a stranger'], ['Steer it', 'Ask for exact changes'], ['Check it', 'Confirm names, dates and sums']], 'Four small steps. After a week they feel like one.'),
    write('Pick a real task you have this week. Write the brief you would give AI.', [['At least 12 words', /(\S+\s+){11}\S+/], ['Who it is for', /\b(for|to) (my|our|the|a|an|new|people|parents|customers?|clients?|staff|friends?|[A-Z]\w+)\b/i], ['How it should look', /\b(short|brief|friendly|simple|clear|warm|polite|sentences?|words|lines?|bullets?|list|table|page|steps|tone|under)\b/i]], 'Write a packing list for my 10-year-olds\' away game on Sunday. We are outside all day and rain is likely. One short list, most important things first.', 'Copy this into any AI tool and try it today. Read the result before you use it.')],
  // 6. Catch its mistakes
  'checking-1': [
    match('Match the thing to the fastest real check.', [['A quote', 'Find the original source'], ['A total', 'Add it up again'], ['A date', 'Look at a calendar'], ['A phone number', 'Call it']], 'Asking the same AI "are you sure?" is not a check. Look outside the chat.'),
    type('Spot the slip. The notes say: "24 guests, 3 per table."', 'AI booked 6 tables. It should be ___.', '8/eight', '24 divided by 3 is 8. Redo the sum that would hurt if it was wrong.')],
  'checking-2': [
    build('Build a fair test.', 'Change only/the name/and compare/the two answers', 'the whole letter/then trust', 'If one small change flips the result, you have found a problem worth reporting.'),
    write('An advert says "young, energetic waiter wanted". Rewrite it so it is fair.', [['Drops "young"', /^(?![^]*\byoung)[^]*\w/i], ['Says what the job really needs', /\b(carry|busy|stand|feet|shift|evening|weekend|friendly|serve|serving|experience|customers?|guests?|team|able|can|fast|quick|enjoy)\w*/i]], 'Waiter wanted. You will be on your feet for busy evening shifts and enjoy looking after guests.', 'Describe the work, not the person you picture doing it.')],
  'checking-3': [
    build('Build a sentence that owns the result.', 'I used AI/to draft it/and/I checked/every figure', 'so blame it/nobody', 'Being open about the tool is fine. Hiding behind it is not.'),
    write('Your report had a wrong total, and a client noticed. Write your reply.', [['Owns it', SORRY], ['Fixes it or says what is right', /\b(correct|right|fix|updated|new|attached|should be|actual)\w*/i], ['Says what you will do differently', /\b(will|from now|next time|in future|going forward|now (check|double))\b|i'll/i]], 'You are right, and I am sorry. I missed it. The correct total is 4,200 and the updated report is attached. From now on I will check every total by hand.', 'Own it, fix it, prevent it. No mention of whose tool it was.')],
  // 7. Jobs that are hard to replace
  'safe-1': [
    match('Match the sign to the example.', [['You must be there', 'Fitting a kitchen'], ['People must trust you', 'Telling a family bad news'], ['Someone must answer for it', 'Signing off a bridge'], ['None of the three', 'Copying names into a list']], 'Look for these three signs in any job, including yours.'),
    type('Finish the three signs.', 'Presence, trust and ___.', 'responsibility/accountability/answering for it', 'When something goes wrong, a person has to answer for it.')],
  'safe-2': [
    match('Match the headline to the calm reading.', [['"AI exposes 1 in 4 jobs"', 'Some tasks in them may change'], ['"This job is safe forever"', 'Nobody can know that'], ['"AI beats doctors"', 'At one test, under set conditions'], ['"Half of tasks can be automated"', 'Can be is not the same as will be']], 'A calm reader asks: which tasks, says who, and by when?'),
    type('Finish the idea.', 'Exposed to AI does not mean ___ by AI.', 'replaced/taken/removed/eliminated', 'The ILO expects most exposed jobs to change, because people are still needed in them.')],
  'safe-3': [
    build('Build a wise way to read a growth figure.', 'Fast growth/in a tiny job/can still mean/few openings', 'always means/easy money', 'US wind turbine technician jobs may grow by half, yet that is only about 6,800 new jobs in ten years. Check the size as well as the speed.'),
    write('You are curious about a new job. Write a message to someone who does it.', [['Asks a question', ASK], ['Asks for something small', /\b(minutes?|quick|short|call|coffee|chat|question|visit|watch|shadow|message)\b/i]], 'Hi Sana, I am thinking about moving into care work. Could I ask you three questions on a 10-minute call this week?', 'Small and specific is easy to say yes to. One chat can save you a year.')],
  'safe-4': [
    match('Match the task you hand over to what you grow.', [['Typing up orders', 'Visiting the customer'], ['Drafting the rota', 'Sorting out a clash in the team'], ['Making the slides', 'Answering the hard questions'], ['Logging the faults', 'Finding out why they happen']], 'Never only give a task away. Decide what you take on in its place.'),
    write('Pitch it to your manager: what AI could take, and what you would do with the time.', [['How much time it frees', NUMBER], ['What you will do with it', /\b(so (i|we)|spend|use|instead|more time|would like|want to|could|visit|help|train|call)\b/i]], 'AI can draft our weekly report, which saves about three hours. I would like to use two of them on visiting our quietest customers.', 'You showed a gain for them and a stronger role for you.')],
  // 8. Care and people work
  'care-1': [
    match('Match the task to the part only a person adds.', [['Giving medicine', 'Seeing that she is frightened'], ['Serving lunch', 'Asking why he ate half'], ['Teaching reading', 'Knowing when to stop for a laugh'], ['Taking blood pressure', 'Keeping the talk going']], 'The task can look simple. The care is in what you do around it.'),
    write('Write a short note that would help the next carer look after Mr Lind.', [['Something you saw', /\b(ate|slept|quiet|tired|smil|walk|said|asked|felt|sad|happy|drank|seem|refus|talk|pain|sore|calm|upset|worried)\w*/i], ['Something that helps', /\b(likes?|loves?|helps?|prefers?|try|enjoys?|better|remind|ask)\b/i]], 'Ate half his lunch and was quiet after his brother called. He likes the radio on. Try asking about his garden.', 'Facts, feeling, and one thing that works. No form asks for that.')],
  'care-2': [
    type('Fix the AI note. The patient said the LEFT knee hurts at night.', 'AI wrote "right knee". Change it to "___ knee".', 'left', 'One wrong word can follow a patient for years. This is why you read every line.'),
    build('Build the rule for health notes.', 'Use only/approved tools/and read/every line/before you save', 'a free chatbot/if you have time', 'Private details stay in approved tools, and your eyes are the last check.')],
  'care-3': [
    match('Match the cold line to the kind one.', [['"That is policy."', '"Here is why, and what I can do."'], ['"Calm down."', '"I can see this is hard."'], ['"You should have called."', '"I am glad you are here now."'], ['"There is nothing I can do."', '"Let me find out who can help."']], 'Same facts. One closes the door and one keeps it open.'),
    write('A father is upset: his son was left out of the team photo. Write your first two sentences.', [['Says sorry or shows you see it', /\b(sorry|apolog|understand|can see|must (have|be)|hear|upset|hurt|right to|hard)\w*/i], ['Offers a next step', /\b(will|i'll|we'll|can|let me|let's|would|could|again|retake|new photo)\b/i]], 'I am so sorry. That must have hurt him. We will take the photo again on Friday, with him in the front row if he likes.', 'Feeling first, then the fix. In the other order it sounds like an excuse.')],
  // 9. Office work
  'office-1': [
    match('Match the doing to the directing.', [['Typing in invoices', 'Setting the checks for invoices'], ['Making the chart', 'Deciding which chart matters'], ['Writing the reply', 'Setting how we reply'], ['Booking the meeting', 'Asking if we need one']], 'You already know what good looks like. That is what directing uses.'),
    write('Write one CV line that shows you directing, not only doing.', [['A strong verb', /\b(set up|led|built|created|designed|introduced|cut|reduced|improved|trained|caught|changed|started|ran|planned|organi[sz]ed|saved|fixed|wrote|managed|checked)\b/i], ['A result with a number', NUMBER]], 'Set up monthly checks that caught 12 invoice errors in one quarter.', 'What you did, and what changed because of it.')],
  'office-2': [
    build('Build an action someone will really do.', 'Theo/calls the supplier/by Thursday/and tells/the group', 'someone/should look into it', 'A name, a verb and a day. Without all three, it will not happen.'),
    write('A colleague has ignored three reminders. Write a message that gets them moving.', [['Asks what is in the way, or offers help', /\?|\b(help|in the way|stuck|need from me|easier)\b/i], ['Says when, or why it matters', new RegExp(TIME.source + '|\\b(because|so that|so we|waiting)\\b', 'i')]], 'Hi Jo, is something in the way with the figures? Payroll closes on Thursday. I can sit with you for 10 minutes today if that helps.', 'Three reminders asked "have you done it?" You asked "what is stopping you?"')],
  'office-3': [
    type('Finish the most useful question in any meeting.', 'What ___ are we solving?', 'problem/problems/issue', 'If nobody can answer, the tool will only make the wrong thing faster.'),
    match('Match the odd rule to a reason it might exist.', [['Two people sign', 'Someone once stole money'], ['Print a copy', 'The system used to crash'], ['Wait 24 hours', 'People change their minds'], ['Call, do not email', 'Emails were being missed']], 'Some reasons are still good. Some are gone. Ask before you scrap or speed up a rule.')],
  // 10. Your own plan
  'plan-1': [
    match('Match the task to Nell\'s label.', [['Printing overdue letters', 'AI could do it'], ['Planning story time', 'AI could help'], ['Helping a nervous visitor', 'It needs me'], ['A report nobody reads', 'Ask if we need it']], 'The fourth label is the one people forget. Some tasks should simply stop.'),
    write('Write two tasks from your own week: one AI could take, and one that needs you.', [['At least 8 words', /(\S+\s+){7}\S+/], ['One for AI', /\bai\b|\b(hand over|automate|chatbot|tool|robot|machine|computer)\b/i], ['One for you', I]], 'AI could sort my inbox every morning. Showing new people around needs me, because they are nervous.', 'That is the start of your map. Add the rest of your week when you have ten minutes.')],
  'plan-2': [
    build('Build a goal you can act on.', 'By March/I will teach/two beginners/to use/the booking tool', 'I want to/get better/at tech', 'You will know on the day whether you did it. That is a clear goal.'),
    write('Write your own goal: one skill, and a date.', [['A date or time', new RegExp(TIME.source + '|\\b(january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|fall|winter|year)\\b', 'i')], ['An action you will take', /\b(i will|i'll|will|teach|learn|make|build|write|finish|run|give|start|practi[cs]e|complete|help)\b/i]], 'By the end of March I will run one 20-minute session that teaches beginners to spot fake emails.', 'Close, useful and wanted. Tell one person about it and it gets harder to skip.')],
  'plan-3': [
    match('Match the claim to proof.', [['"Good with people"', 'Calmed 3 complaints without a refund'], ['"Organised"', 'Moved 4,000 books in two days'], ['"Quick learner"', 'Ran the new system in a week'], ['"Team player"', 'Covered 6 shifts and trained a starter']], 'Anyone can write the left side. Only you can write the right side.'),
    write('Write your own proof: the problem, what you did, and what changed.', [['What you did', I], ['A number, or a clear change', new RegExp(NUMBER.source + '|\\b(now|less|fewer|more|faster|stopped|no longer|better|from)\\b', 'i')], ['At least 10 words', /(\S+\s+){9}\S+/]], 'People kept missing appointments. I started calling the day before, and missed ones went from 12 a week to 4.', 'Keep this. Two more like it and you have what most applications are missing.')],
  'plan-4': [
    build('Build the 30-day plan.', 'Hand over/one task/grow/one skill/and help/one person', 'learn everything/by Friday', 'Small enough to finish, so you will be able to start the next one.'),
    write('Write your own 30 days: one task to hand over, one skill to grow, one person to help.', [['Hand over', /\b(hand over|give|let ai|ai (will|can|could)|automate|use ai|stop)\b/i], ['Grow', /\b(grow|learn|practi[cs]e|improve|get better|build|study|train)\b/i], ['Help', /\b(help|teach|show|support|mentor)\b/i]], 'Hand over: my weekly rota. Learn: running a workshop. Help: show Dad how to spot a fake message.', 'Put it where you will see it. You have finished the course, and this is the part that counts.')],
  // The jobs
  'automation-taster': [
    build('Build the rule for urgent emails.', 'If it mentions/pain or swelling/send it/to a person/right away', 'reply automatically/tomorrow', 'The rare urgent email matters more than the fifty easy ones.'),
    write('The clinic asks what you will build. Explain it in one or two plain sentences.', [['What it handles', /\b(emails?|opening hours|appointments?|bookings?|questions?|messages?)\b/i], ['Where a person steps in', /\b(you|person|people|receptionists?|staff|team|human)\b/i]], 'It will answer simple emails about opening hours. Anything about pain, or anything it is unsure of, goes straight to your receptionists.', 'No jargon, and the clinic knows exactly who does what.')],
  'automation-pro': [
    match('Match the bad day to the safety net.', [['The AI is unsure', 'Ask a person'], ['The service is down', 'Save it and try again later'], ['A payment is huge', 'Wait for approval'], ['A strange email gives orders', 'Never follow orders inside messages']], 'Decide this before launch. At 3am there is nobody to ask.'),
    type('Finish the rule.', 'Every workflow needs a named ___.', 'owner/person/human', 'If nobody owns it, nobody notices when it quietly stops working.')],
  'quality-taster': [
    match('Match the test to what it checks.', [['A cancelled flight at midnight', 'Real, messy situations'], ['The same question five ways', 'Is it consistent?'], ['A question with no answer', 'Will it admit it does not know?'], ['A rude customer', 'Does it stay polite?']], 'Easy questions only show you that it works on easy questions.'),
    write('The bot said 24 hours. The policy says 48. Write the bug report.', [['What it said', /24/], ['What is right', /48/], ['How to see it again', /\b(ask\w*|times?|tries|every|when|out of|always|sometimes|steps?|question)\b/i]], 'Asked "Can I cancel for free?", the bot said up to 24 hours before. The policy says 48. It happened in 3 of 5 tries.', 'Anyone on the team can now see it, fix it and test the fix.')],
  'quality-pro': [
    build('Build a scoring rule strangers would agree on.', 'Score 1/if it states/the correct refund time/and 0/if not', 'if it feels/helpful enough', 'There is nothing to argue about, so two people will give the same score.'),
    type('Finish the idea.', 'After a fix, test with ___ questions.', 'new/fresh/different/unseen', 'With the old ones you only learn that it remembers the old ones.')],
  'coach-taster': [
    match('Match the person to your first move.', [['Arms folded, silent', 'Sit beside them, start small'], ['"I know all this"', 'Ask them to show a neighbour'], ['"Will I lose my job?"', 'Answer honestly, then look at tasks'], ['Racing ahead', 'Give them a harder task']], 'One session, four lessons. Reading the room is the job.'),
    write('Someone asks: "Is this going to replace me?" Write your answer.', [['Honest: no false promise', /\b(can'?t|cannot|don'?t know|not sure|nobody|no one|honest|might|may|could|some)\b/i], ['Something they can do', /\b(let'?s|we can|you can|look|start|learn|tasks?|together|help|show)\b/i]], 'I can\'t promise it won\'t change your job. Let\'s look at your week together and find the parts that need you.', 'False comfort breaks trust. A true answer with a next step builds it.')],
  'coach-pro': [
    type('Finish the idea.', 'A new habit lasts when it is tied to a real ___.', 'task/job/problem/need', 'People remember what helped them on Tuesday, not what was on slide 14.'),
    build('Build a rule people can follow.', 'Never paste/customer names/into tools/we have not approved', 'be careful/where possible', 'You can tell at once whether you followed it.')],
  'creative-taster': [
    match('Match the flat idea to the one only Rosa has.', [['A smiling model', 'Her regular of 30 years'], ['A golden loaf', 'Her burnt-edge rye'], ['"Fresh every day"', '"Lights on at 4am since 1994"'], ['A stock kitchen', 'Her dented blue mixer']], 'AI gives you what is typical. You bring what is true.'),
    write('Give the AI a note that would improve this poster: "a nice loaf on a table".', [['An exact change', /\b(make|use|add|remove|move|change|show|cut|replace|bigger|smaller|darker|lighter|closer|crop|put)\b/i], ['A detail from her bakery', /\b(rosa|rye|burnt|flour|mixer|hands?|4 ?am|dawn|window|queue|regulars?|30|thirty|street|crust|apron|oven|bakery)\b/i]], 'Show Rosa\'s floury hands breaking her dark rye, close up. Remove the table. One warm light, as if it is 4am.', 'It now belongs to one bakery and no other.')],
  'creative-pro': [
    type('Finish the idea.', 'When anyone can make a hundred images, the skill is ___.', 'choosing/selection/taste/selecting/editing/picking/deciding', 'You are paid for knowing which one, and why.'),
    build('Build an answer for "Why pay you?"', 'You are paying/for the right idea/made to work/for your customers', 'for fast pictures/because I am an artist', 'Talk about their result, not about your effort or your tools.')],
  'risk-taster': [
    match('Match the plan to the question it needs.', [['"It flags students"', 'And then what happens to them?'], ['"It is 90% accurate"', 'Who is in the other 10%?'], ['"Nobody has complained"', 'Do people know how to?'], ['"It decides by itself"', 'Who can overrule it?']], 'You are not there to say no. You are there to ask early.'),
    write('The team says you are slowing them down. Write a reply that keeps them on side.', [['Shows a way forward', /\b(can|could|let'?s|launch|if we|so (that )?we|fix\w*|then|ready|start)\b/i], ['Names a clear next step', new RegExp(NUMBER.source + '|' + TIME.source + '|\\b(first|teacher|person|check|test|pilot|small)\\b', 'i')]], 'I want this to launch too. If a teacher reviews every flag and we test it with one class first, we can start on Monday.', 'A yes with conditions gets you invited back. A flat no does not.')],
  'risk-pro': [
    build('Build the first message to customers.', 'We froze/your account/by mistake/It is open again/and we are sorry', 'due to an AI error/some users/were affected', 'It says what happened, what is true now, and it does not hide behind the tool.'),
    type('Finish the idea.', '"An AI error" hides which ___ let it act alone.', 'person/people/human/manager/team/decision', 'Someone chose to let it act without a check. That choice is what you fix.')],
  'field-taster': [
    match('Match what you notice to what you check.', [['The unit is buried in snow', 'Is air getting through?'], ['A burning smell', 'Turn it off, then look'], ['It rattles when it starts', 'Is something loose?'], ['The new part changed nothing', 'Was that ever the cause?']], 'Your eyes, ears and nose are the sensors the app does not have.'),
    write('The heating is back on. Tell the family what went wrong and what to do next time.', [['The cause, in plain words', /\b(snow|blocked|air|buried|covered|ice)\b/i], ['What they can do', /\b(keep|clear|brush|check|call|sweep|move|look)\b/i]], 'Snow was covering the unit outside, so it could not get air. If it snows again, brush it clear and leave a gap around it.', 'They understand it, they can prevent it, and they will call you again.')],
  'field-pro': [
    type('Finish the rule.', 'If you smell gas, get everyone ___ first.', 'out/outside/out of the house/away', 'Leave, then call the gas emergency line from outside. No app gets a vote.'),
    match('Match the clue to the sense that catches it.', [['A warm socket', 'Touch, with care'], ['A grinding motor', 'Hearing'], ['Damp behind a cupboard', 'Smell'], ['A slightly bent panel', 'Sight']], 'A manual describes the usual case. Your senses tell you about this one.')],
}
