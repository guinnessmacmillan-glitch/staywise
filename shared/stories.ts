/**
 * Every lesson opens with a short made-up example of someone working beside AI,
 * ends by asking what made them hard to replace, and leaves the learner one real step.
 */
export interface Story {
  who: string
  job: string
  /** The situation, what the AI did, what the person did. */
  beats: [string, string, string]
  /** Why they were hard to replace. The first is right; the app shuffles. */
  keep: [string, string, string]
  why: string
  /** One thing the learner can do today. */
  move: string
}

export const stories: Record<string, Story> = {
  'basics-1': { who: 'Priya', job: 'Museum guide', beats: [
    'A visitor shows Priya a chatbot answer about a painting on the wall.',
    'It names the artist, the year and a romantic story behind it. The story sounds lovely.',
    'Priya checks the museum file. The artist is right. The love story is invented. She tells the visitor the true one, and it is better.'],
    keep: ['She knew how to find out what was true', 'She could talk faster than the chatbot', 'She refused to look at the answer'],
    why: 'Anyone can read out an answer. Priya could tell which part of it was real.',
    move: 'Ask a chatbot about something you know very well. Find one thing it gets wrong or leaves out.' },
  'basics-2': { who: 'Tomás', job: 'Hotel night manager', beats: [
    'Tomás uses AI to translate notes from guests. It has worked perfectly for weeks.',
    'Tonight it turns "my son cannot have nuts" into "my son does not like nuts".',
    'The wording feels odd to him, so he calls the room and asks. It is an allergy. He warns the kitchen himself.'],
    keep: ['He noticed when the stakes changed', 'He spoke every language', 'He stopped using translation from that night on'],
    why: 'The tool was fine for towel requests. Tomás knew that an allergy needs a different level of care.',
    move: 'Pick one task you give to AI. Write down when you would stop trusting it.' },
  'basics-3': { who: 'Dana', job: 'Office administrator', beats: [
    'Dana spent half of each week typing up meeting notes. Now AI does it in minutes.',
    'The notes are tidy. But three meetings in a row end with the same problem, and the AI just writes it down each time.',
    'Dana spots the pattern, gets two teams in a room, and the problem is gone. Her job is now running the meetings, not typing them.'],
    keep: ['She moved from recording problems to solving them', 'She typed faster than she did before the change', 'She kept the AI a secret'],
    why: 'The typing went away. The part that needed someone to notice and act grew.',
    move: 'List five things you do in a week. Mark the ones that need you to notice, decide or care.' },
  'asking-1': { who: 'Kofi', job: 'Football coach', beats: [
    'Kofi asks AI for a training plan. It gives him one that would suit professionals.',
    'His team is under-10s, on half a pitch, with two footballs. The AI did not know, because he did not say.',
    'He tells it all that, and adds that one girl is coming back from a broken wrist. The next plan is one he can use tonight.'],
    keep: ['He knew his team and could put it into words', 'He knew a secret command', 'He picked the most expensive tool and trusted it'],
    why: 'The AI knows about football. Kofi knows these ten children. That is the part he brought.',
    move: 'Before your next request, write one line on who it is for and one on what they need.' },
  'asking-2': { who: 'Lena', job: 'Wedding florist', beats: [
    'Lena wants AI to help write messages to her couples.',
    'The first try sounds like a bank: "We are pleased to confirm your floral requirements."',
    'She pastes in two messages she wrote by hand and says "like this". Then she changes one line, because this bride just lost her grandmother.'],
    keep: ['She knew what her voice and this moment needed', 'She asked again and again until it sounded perfect', 'She wrote a very long request'],
    why: 'Examples taught the AI her style. Only Lena knew what this bride needed to hear.',
    move: 'Save three pieces of your own best writing. They are your style guide for any AI tool.' },
  'asking-3': { who: 'Sam', job: 'Care home assistant', beats: [
    'Sam wants help planning a week of activities for the residents.',
    'A colleague suggests pasting in all the residents\' files so the AI "really knows them".',
    'Sam types "a group of eight, two use wheelchairs, one loves jazz" and leaves out every name. Then Sam asks the residents which ideas they like.'],
    keep: ['People could trust them with private things', 'They gave the AI as much as possible', 'They let the AI choose the activities for each person'],
    why: 'Being someone people trust with their details is a skill, and it is hard to hand to a tool.',
    move: 'Rewrite one request so it works without a single name or private detail.' },
  'checking-1': { who: 'Marta', job: 'Events planner', beats: [
    'AI drafts the invitation for a school reunion, with the date, the venue and a friendly welcome.',
    'It says "Saturday 14 June". The 14th is a Sunday that year.',
    'Marta checks days against dates on every job, because she once saw forty people turn up a day early. She fixes it in ten seconds.'],
    keep: ['She knew where mistakes hide and what they cost', 'She read every word five times', 'She never used AI for anything that would be printed'],
    why: 'Experience told her which ten seconds of checking mattered most.',
    move: 'Write your own three-item checklist: the mistakes that would hurt most in your work.' },
  'checking-2': { who: 'Imran', job: 'Lettings agent', beats: [
    'Imran\'s agency gets a tool that ranks people who apply for flats.',
    'It is fast, and the top of the list looks sensible every time.',
    'He looks at the bottom of the list. Applicants who get housing support are always there, even with perfect payment records. He takes it to his manager with ten examples.'],
    keep: ['He looked for who was being left out', 'He ranked people faster by hand', 'He trusted the list because it was consistent'],
    why: 'A tool can be consistently unfair. Imran looked where nobody had asked him to.',
    move: 'Next time a tool gives you a ranked list, read the bottom first and ask why they are there.' },
  'checking-3': { who: 'Grace', job: 'Pharmacy technician', beats: [
    'The system flags a prescription as safe to hand over.',
    'Its checks pass. But the customer mentions a new tablet they bought online, which is not on their record.',
    'Grace stops and gets the pharmacist. It takes five more minutes, and the customer thanks her for asking.'],
    keep: ['She listened, and took responsibility for stopping', 'She knew more facts than the system and could prove it', 'She always ignored the system'],
    why: 'The system could only check what it was told. Grace heard the thing that changed the answer, and acted on it.',
    move: 'Think of one decision you would put your name to. Say out loud how you would explain it.' },
  'automation-taster': { who: 'Yusuf', job: 'Workflow builder', beats: [
    'A plumbing firm wants a chatbot on its website. That is all they ask for.',
    'AI could build the chatbot in an afternoon.',
    'Yusuf spends the morning by the phone first. Most calls are "where is my plumber?" He sets up a text message with the arrival time, and the calls drop away.'],
    keep: ['He found the real problem before building', 'He built the chatbot quickly, then asked for feedback', 'He knew the newest tools'],
    why: 'AI can build what you ask for. Yusuf worked out what they should have asked for.',
    move: 'Watch someone do a dull task for ten minutes. Note every step they forget to mention.' },
  'automation-pro': { who: 'Bea', job: 'Workflow builder', beats: [
    'Bea\'s system answers order questions for an online shop. It has run for months without trouble.',
    'One night a supplier changes a file, and the AI starts telling customers their orders are cancelled.',
    'An alarm Bea set up catches it after four messages and stops the system. She calls those four customers herself.'],
    keep: ['She planned for failure and owned it', 'Her system never made mistakes', 'She checked every single message by hand'],
    why: 'Everything breaks at some point. People keep working with the person who sees it coming and puts it right.',
    move: 'Take something you rely on every day. Write down how you would know if it quietly broke.' },
  'quality-taster': { who: 'Noor', job: 'AI quality reviewer', beats: [
    'A gardening app has a new plant helper. The team tests it with neat questions and it does very well.',
    'Noor types the way her uncle does: "leafs gone yellow help is it dying".',
    'The helper confidently tells her to water it more. Yellow leaves often mean too much water. Noor knows, because she has killed that plant herself.'],
    keep: ['She knew plants, and how real people ask', 'She ran far more tests than anyone else on the team', 'She wrote very neat questions'],
    why: 'Knowing the subject and the people made her tests better than a thousand tidy ones.',
    move: 'Choose a subject you know well. Write three messy questions a real beginner would ask.' },
  'quality-pro': { who: 'Eli', job: 'AI quality reviewer', beats: [
    'Two reviewers score the same chatbot answer. One gives it 9. The other gives it 4.',
    'The team wants an AI to settle it and score everything from now on.',
    'Eli asks both reviewers why. One was scoring politeness, the other accuracy. Eli splits the score in two, and they agree from then on.'],
    keep: ['They worked out what "good" should mean', 'They picked the average score and moved on', 'They let the AI decide'],
    why: 'An AI can apply a standard. Somebody has to decide what the standard is.',
    move: 'Take something you call "good". Write two yes or no questions that a stranger could use to judge it.' },
  'coach-taster': { who: 'Rosalind', job: 'AI workplace coach', beats: [
    'Rosalind is teaching a housing office to use AI. Everyone has already had the video course.',
    'The course was clear and complete. Almost nobody uses the tool.',
    'She has lunch with the quietest person there. He is afraid of looking stupid in front of his team. She starts a small group for beginners, and he is the first to join.'],
    keep: ['She made it safe for people to learn', 'She had better slides', 'She made the course longer and added a test'],
    why: 'The information was already there. What was missing was trust, and that came from a person.',
    move: 'Teach one person one useful thing this week. Watch their face, not the screen.' },
  'coach-pro': { who: 'Owen', job: 'AI workplace coach', beats: [
    'A warehouse team was trained on an AI planning tool. A month later they are back to paper.',
    'The dashboard says "low engagement" and suggests sending reminder emails.',
    'Owen goes to a night shift. The tablets are at the far end of the building. He gets them moved next to the loading bay, and people start using them.'],
    keep: ['He went to see what was really happening', 'He sent better reminders to everyone in the team', 'He blamed the team'],
    why: 'The data said that people had stopped. Only being there showed why.',
    move: 'Find something people "should" use but do not. Ask one of them what gets in the way.' },
  'creative-taster': { who: 'Mina', job: 'Illustrator', beats: [
    'A small tea company wants a new label. The owner has already made fifty with AI.',
    'They are pretty. They all have the same misty mountain.',
    'Mina asks how the company began. It was a thermos on a night bus. She draws the bus. Now people ask about it in shops.'],
    keep: ['She found the story that only they had', 'She drew many more labels than the AI could', 'She used brighter colours'],
    why: 'Fifty options were not the problem. Not one of them was about this company.',
    move: 'Ask someone how their business or hobby started. Find the detail nobody else has.' },
  'creative-pro': { who: 'Jonas', job: 'Video director', beats: [
    'Jonas is making a short film for a hospice. AI gives him twenty scripts.',
    'Script seven is beautiful and very sad. It would win awards.',
    'He reads it to two nurses. "It is not like that here," they say. "People laugh a lot." He throws it out and films the laughing.'],
    keep: ['He had the judgement to turn down a beautiful wrong answer', 'He chose the most emotional script and added music to it as well', 'He asked for twenty more'],
    why: 'When making things is easy, knowing what to reject is worth more.',
    move: 'Take three versions of anything. Choose one, and explain why in a single sentence.' },
  'risk-taster': { who: 'Amara', job: 'AI risk analyst', beats: [
    'A gym wants cameras that use AI to spot people who might hurt themselves.',
    'The demo is impressive. It catches a bad lift straight away.',
    'Amara asks where the video goes, who can watch it, and whether it covers the changing room corridor. It does. They move that camera before opening day.'],
    keep: ['She asked what nobody wanted to ask', 'She said no to every new idea she was shown', 'She understood the code best'],
    why: 'The demo answered "does it work?" Amara asked "for whom, and at what cost?"',
    move: 'Choose an app you use. Find out one thing it does with your data.' },
  'risk-pro': { who: 'Viktor', job: 'AI risk analyst', beats: [
    'An airline\'s chatbot promised a refund that its rules do not allow. The customer has a screenshot.',
    'An AI drafts the reply: "We are not responsible for chatbot errors."',
    'Viktor stops it. He pays the customer, says sorry, and has refund answers taken from the real policy page from now on.'],
    keep: ['He weighed what was fair, not just how to win', 'He found a clever excuse', 'He switched off all chatbots until the case was over'],
    why: 'Someone had to decide what kind of company they wanted to be. A draft cannot do that.',
    move: 'Read one news story about AI going wrong. Work out which human decision came first.' },
  'field-taster': { who: 'Teo', job: 'Lift engineer', beats: [
    'A lift in a block of flats keeps stopping at floor three. The monitoring system says "replace door motor".',
    'It has seen thousands of lifts, and the motor is the usual cause.',
    'Teo rides it and listens. There is a small scrape at floor three. A child\'s toy is stuck in the door track. He fixes it for free and tells the building why.'],
    keep: ['He was there, and knew what to listen for', 'He replaced parts quickly', 'He knew more lifts than the system had on file'],
    why: 'The system knew the usual answer. Teo was in the place where the real one was.',
    move: 'Fix one small thing with your hands this week. Notice what no video told you.' },
  'field-pro': { who: 'Hana', job: 'Solar installer', beats: [
    'The design software gives Hana a perfect panel layout for an old farmhouse.',
    'It worked from satellite photos. On screen, the roof looks strong.',
    'She presses a beam in the loft and it is soft. She stops the job and shows the owner the rot. They repair the roof first, and he recommends her to the whole village.'],
    keep: ['She took responsibility for safety and told the truth', 'She followed the plan exactly, as the owner had asked', 'She finished the job faster'],
    why: 'Stopping cost her a day. It earned the kind of trust that keeps people calling.',
    move: 'Look up one trade or hands-on course near you. Find out how people get started.' },
}

/** For each career: work that is easier to replace, and what to grow into instead. */
export const shifts: Record<string, [string, string][]> = {
  automation: [['Building exactly what you are asked for', 'Finding the problem worth solving'], ['Knowing one tool', 'Understanding how a business runs'], ['Setting it up and leaving', 'Being the one who answers when it breaks']],
  quality: [['Clicking good or bad', 'Defining what good means'], ['Testing with tidy questions', 'Knowing a subject and its real people'], ['Reporting a score', 'Saying "not yet", and why']],
  coach: [['Reading out slides', 'Making it safe to be a beginner'], ['Explaining the buttons', 'Changing how a team works'], ['Sending the video', 'Being in the room']],
  creative: [['Making more versions', 'Choosing the right one'], ['Following the trend', 'Finding the true detail'], ['Delivering files', 'Earning a client\'s trust']],
  risk: [['Filling in the checklist', 'Asking what is missing from it'], ['Quoting the rule', 'Judging what is fair'], ['Saying no', 'Finding the safe way to yes']],
  field: [['Swapping the usual part', 'Finding the real cause'], ['Following the plan', 'Noticing what the plan missed'], ['Finishing fast', 'Being trusted in someone\'s home']],
}
