/* messages.js - practice messages for Beat the Scammer. All of them are made up. 1 = scam, 0 = normal. */
window.MESSAGES = {
  // Week 1: labelled examples the AI trains on. The learner reads the first ten.
  train: [
    ['Congratulations you won a lottery prize of 25 lakh, claim now', 1], ['Lab is shifted to room 204 this afternoon', 0],
    ['Free recharge offer, click this link to win', 1], ['Can you send me the notes from the physics class', 0],
    ['You are the lucky winner of a free phone, claim your prize', 1], ['Mess timing is changed to 8 pm today', 0],
    ['Urgent offer: win cash every day, click here', 1], ['Please bring the lab record tomorrow morning', 0],
    ['Claim your free gift card now, offer ends today', 1], ['Happy birthday, see you at the canteen', 0],
    ['Win a free trip to Goa, click the link now', 1], ['The bus leaves the college gate at 5 pm', 0],
    ['Lucky draw winner, claim your cash prize today', 1], ['Your library book is due on Friday', 0],
    ['Free cash bonus is waiting, click to claim', 1], ['Shall we meet after class to finish the project', 0],
    ['You won a car in our lottery, send fee to claim', 1], ['Mom said call her when you reach the hostel', 0],
    ['Exclusive offer, win gold coins free', 1], ['The exam timetable is on the notice board', 0],
    ['Click now to get your lottery cash', 1], ['Your electricity bill for this month is 640 rupees', 0],
    ['Winner winner, your prize money is ready to claim', 1], ['Sir has cancelled the morning class today', 0],
    ['Get free data pack, click this offer link', 1], ['Your parcel was delivered to the hostel office', 0],
    ['You have won a cash gift, reply to claim now', 1], ['Bank holiday on Monday, plan your visit', 0],
    ['Limited offer free laptop for students, click here', 1], ['I paid the canteen bill, send me your share', 0],
    ['Lottery result out, you win 10 lakh cash', 1], ['Please call the office about your hostel form', 0]
  ],
  test1: [
    ['You won a free holiday, click to claim', 1], ['Is the lab record due tomorrow', 0], ['Lucky winner, collect your cash prize', 1], ['See you at the canteen at 5 pm', 0],
    ['Lottery offer, win 50 lakh today', 1], ['The project class is moved to Friday', 0], ['Claim your free gift now', 1], ['Please send the timetable for the exam', 0],
    ['Click this link for a cash bonus', 1], ['Are you free after class today', 0], ['Your prize money is waiting, claim it', 1], ['Your library book is ready at the office', 0],
    ['Free phone offer for lucky students', 1], ['Bus is late, start the class without me', 0], ['Win gold in our lucky draw', 1], ['Mom sent a parcel to the hostel', 0]
  ],
  // Week 2: the scammers change their words. The learner labels these, then the AI trains again.
  fresh: [
    ['Your KYC expired, account blocked, verify at once', 1], ['L0ttery w1nner, cla1m pr1ze', 1],
    ['Electricity connection will be cut tonight, call this officer', 1], ['The hostel water supply will be off tonight', 0],
    ['Fr3e c4sh for you, cl1ck', 1], ['Your account statement for June is ready at the branch', 0],
    ['Your parcel is held at customs, pay the fee by UPI', 1], ['Pay your exam fee at the college office by Monday', 0],
    ['Police case on your number, call the officer at once', 1], ['The placement officer will visit our class on Tuesday', 0],
    ['Share the OTP to verify your blocked card', 1], ['Verify your name on the exam list before Monday', 0],
    ['Accept this UPI request to get your refund', 1], ['I sent the money for dinner by UPI', 0]
  ],
  test2: [
    ['KYC pending, your account is blocked, share OTP', 1], ['Your class test is on Monday', 0],
    ['W1nner of l0ttery, cl1ck to cla1m', 1], ['The parcel from home is at the hostel office', 0],
    ['Electricity will be cut at once, call officer to verify', 1], ['Is the electricity back in the hostel', 0],
    ['Parcel held at customs, pay fee now', 1], ['Pay the canteen bill when you reach', 0],
    ['Refund ready, accept UPI request and share OTP', 1], ['I will call you after the lab', 0],
    ['Your card is blocked, verify with OTP', 1], ['Bring your ID card for the exam', 0],
    ['Fr3e pr1ze, cla1m c4sh', 1], ['The timetable for Tuesday is changed', 0],
    ['Police officer calling about your blocked number', 1], ['Send me the project file tonight', 0]
  ]
};
