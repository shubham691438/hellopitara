// Everything personal lives in this file. A new customer = a new copy of GIFT, their photos and their message.
window.GIFT = {
  to: 'Dev', from: 'Zoya',
  ninja: { village: 'Hidden Hostel', move: 'Vanishing When The Bill Comes', weak: 'Free samosas' },
  boss: { name: 'The Monday Alarm', hello: 'Wake up, Dev. You have a 9 am.', taunts: ['Snoozing me? Again?', 'I know you are awake.', 'I will ring every five minutes. For life.'], hits: ['You have already missed two calls.', 'Your boss says good morning.'], bye: 'Fine. Five more minutes.' },
  last: {
    title: 'The last scroll', photos: [
      ['roof', 'The hostel roof, 2 am', 'You said we would study. We counted water tanks.'],
      ['noodles', 'One bowl, two spoons', 'You said you were not hungry. The bowl remembers.'] ],
    message: ['You vanish when the bill comes.', 'But you have never vanished when I needed you.', 'Four in the morning, bus stand, rain. You came in slippers.', 'That is the strongest move I have ever seen.', 'Happy birthday, ninja.'] }
};
// The free version: a name and one habit make a ninja.
window.HABITS = {
  sleep: { say: 'Sleeping', village: 'Hidden Blanket', weak: 'Sunlight', moves: ['Five More Minutes', 'Deep Sleep In Broad Daylight', 'Vanishing Before Chores'] },
  food: { say: 'Eating', village: 'Hidden Canteen', weak: 'Free samosas', moves: ['One Bite Becomes Half', 'The Invisible Second Plate', 'Smelling Biryani From Two Streets Away'] },
  late: { say: 'Being late', village: 'Hidden Traffic', weak: 'Clocks', moves: ['I Am Almost There', 'Left Home In Spirit Only', 'The Old Location Trick'] },
  think: { say: 'Overthinking', village: 'Hidden Doubt', weak: '“We need to talk”', moves: ['Replaying A Talk From 2019', 'Reading One Text Forty Times', 'Typing, Then Deleting'] },
  calls: { say: 'Ignoring calls', village: 'Hidden Silence', weak: 'Unknown numbers', moves: ['Watching It Ring', 'Seen But Not Replied', 'Sorry, It Was On Silent'] },
  borrow: { say: 'Borrowing things', village: 'Hidden Charger', weak: 'People with a good memory', moves: ['Borrowing Until Death', 'This Was Always Mine', 'Returning It Next Week'] }
};
