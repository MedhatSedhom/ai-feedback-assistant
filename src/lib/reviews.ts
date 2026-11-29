export type Review = { id: number; author: string; rating: number; text: string };

/** Fictional reviews for a fictional product ("Lumen desk lamp"). */
export const sampleReviews: Review[] = [
  { id: 1, author: "Alex", rating: 5, text: "The light is bright and warm. Setup took two minutes and the touch dimmer is great." },
  { id: 2, author: "Sam", rating: 2, text: "Battery life is poor. It died after three hours and charging is slow." },
  { id: 3, author: "Priya", rating: 4, text: "Nice design and very bright. The base feels a bit light, but the price is fair." },
  { id: 4, author: "Jonas", rating: 1, text: "Arrived with a broken hinge. Support took a week to reply." },
  { id: 5, author: "Mia", rating: 5, text: "Perfect for reading at night. The warm mode is easy on the eyes and the battery lasts all week for me." },
  { id: 6, author: "Leo", rating: 3, text: "Good light, but the USB cable is too short and the price feels high." },
];
