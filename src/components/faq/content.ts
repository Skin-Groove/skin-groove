// Copy from Sammy, the founder. Keep her wording. Answers render with
// `set:html`, and an array renders one paragraph for each item. Sammy approved
// the booking questions, which we drafted for her on 2026-11-15. She sent the
// other sections again on 2026-12-07. The cancellation, late arrival, and
// refund answers match the policies in the intake form. Sahand approved them
// on 2026-12-07.
// Her shipping and return questions wait until the shop opens, because they
// link policies that do not exist yet.

import { inSentence, services } from '@/lib/services'

export const faqGroups = [
	{
		id: 'getting-started',
		title: 'Getting started',
		topic: 'Getting started',
		questions: [
			{
				question: 'I have no idea where to start. Is that okay?',
				answer:
					'More than okay. You don’t need to know your skin type, memorize ingredients, or show up with a perfect routine. That’s why you’re here!',
			},
			{
				question: 'What should I have ready for my consultation?',
				answer:
					'Your current skincare products (or a list of them), a little background on your skin concerns, and any questions you want to ask. Clear photos will be requested in your intake form as well. Please fill out your intake form at least 24 hours before we meet.',
			},
			{
				question: 'Is Skin Groove right for sensitive or reactive skin?',
				answer:
					'A barrier-first, thoughtful approach is at the heart of Skin Groove. Recommendations can be adapted for sensitive or reactive skin, but persistent or severe symptoms should be evaluated by a medical professional.',
			},
			{
				question:
					'Can I work with Skin Groove if I’m currently using prescription acne treatments?',
				answer: [
					'It just depends on what you’re looking for help with! If you’re using prescriptions like tretinoin, clindamycin, or spironolactone and just want help building a gentle, barrier-supportive routine to support that, I can definitely help!',
					'However, my acne approach is designed to be followed on its own, not alongside prescription acne treatments. Combining different approaches can overwhelm your skin and make it harder to track progress.',
					'If you’re currently taking Accutane (isotretinoin), I recommend keeping your skincare guidance with your dermatologist throughout treatment.',
				],
			},
		],
	},
	{
		id: 'consultations',
		title: 'Virtual consultations',
		topic: 'Consultations',
		questions: [
			{
				question: 'What is a virtual skincare consultation?',
				answer:
					'A one-on-one appointment where we talk through your skin concerns, goals, current products, and habits. From there, we build a realistic routine that makes sense for your skin and your life.',
			},
			{
				question: 'Do I need to live in Philadelphia to book?',
				answer:
					'Nope! Skin Groove is virtual, so you can book from wherever you are. Availability may depend on where you live and the services being offered.',
			},
			{
				question:
					'What’s the difference between a regular skin consultation and an acne consultation?',
				answer:
					'A regular skin consultation is great for routine guidance and general skin goals. Acne consultations allow more time to go through your skin history, triggers, current routine, and all the acne-related information you will need to know in order to clear!',
			},
			{
				question: 'Will I get a personalized skincare routine?',
				answer:
					'If you book a consultation, then yes! Routine recommendations are tailored to your skin concerns, goals, preferences, and what you can realistically stick with long term.',
			},
			{
				question: 'Can you diagnose my skin condition or prescribe medication?',
				answer:
					'No. Virtual esthetician consultations focus on skincare education and product guidance, not medical diagnosis or prescriptions. If something needs medical evaluation, I’ll encourage you to see a dermatologist or other qualified healthcare professional.',
			},
		],
	},
	{
		id: 'booking',
		title: 'Booking & your appointment',
		topic: 'Booking',
		questions: [
			{
				question: 'How much does a consultation cost?',
				answer: `${services.consult.name} is ${services.consult.price}, and ${inSentence(services.acne.name)} is ${services.acne.price}. You’ll see the price again on the booking page when you choose a time, before you book.`,
			},
			{
				question: 'Why do I have to wait for my booking to be confirmed?',
				answer:
					'I look over each booking request myself, so I can make sure the time works. Once I confirm it, you’ll get an email with your appointment details and your intake form.',
			},
			{
				question: 'How do I join my consultation?',
				answer:
					'We meet on Google Meet. The link is in your confirmation email and your calendar invite. You can join from a computer, or from a phone with the Google Meet app.',
			},
			{
				question: 'Can I cancel or reschedule?',
				answer:
					'Yes. Use the link in your confirmation email to reschedule or cancel. Please give at least 24 hours’ notice, so the time can go to someone else. If you cancel or reschedule within 24 hours of your appointment, the consultation fee may be forfeited.',
			},
			{
				question: 'What if I miss my appointment?',
				answer:
					'Your time is reserved just for you, so a missed appointment may mean the consultation fee is forfeited. If something came up, reach out and we’ll figure out next steps.',
			},
			{
				question: 'What if I’m running late?',
				answer:
					'Join as soon as you can! Since your time is reserved just for you, we’ll use whatever time is left. If you’re very late, we may need to reschedule.',
			},
			{
				question: 'Can I get a refund?',
				answer:
					'If you cancel with at least 24 hours’ notice, you’ll get a full refund. Your consultation fee covers the time I spend reviewing your intake, assessing your routine, meeting with you, and building your personalized recommendations, so once a consultation is complete, it’s non-refundable.',
			},
			{
				question: 'Can I book if I’m under 18?',
				answer:
					'Yes, if you’re 13 or older. A parent or guardian books for you, using your name. You fill out the intake form yourself, and they complete a short consent section of it with you.',
			},
			{
				question: 'Is my information private?',
				answer:
					'Yes. Your intake answers and photos are used only for your consultations. They are never sold, and never used in marketing without your separate permission. Read our <a href="/privacy">privacy policy</a> and our <a href="/health-data">consumer health data privacy policy</a>.',
			},
		],
	},
	{
		id: 'products',
		title: 'Products & homecare',
		topic: 'Products',
		questions: [
			{
				question: 'Can I purchase skincare through Skin Groove?',
				answer:
					'Yes! Skin Groove offers a curated selection of skincare products chosen with skin health and thoughtful routines in mind.',
			},
			{
				question: 'Do I need to buy all new products from Skin Groove?',
				answer:
					'It totally depends! If you don’t have acne concerns and something you already own is a good fit for your skin and goals, there may be no reason to replace it. Otherwise, you can expect some adjustments to your current products. If I recommend a new product for you, I ask that you purchase it through Skin Groove so I can continue providing guidance and support as you incorporate it into your skincare routine.',
			},
			{
				question: 'Do I have to book a consultation to shop?',
				answer:
					'Absolutely not! You can shop available products directly, but a consultation can help if you’re unsure of things like what makes sense for your skin or where a product fits into your current routine. Certain active products (Mandelic Acid, Clear Plex, Hydroxi) should not be purchased without instruction given during a consultation in order to prevent adverse reactions and ensure the best results.',
			},
			{
				question: 'How do I know what order to use everything in?',
				answer:
					'Don’t worry, I’ve got you! You’ll get a personalized digital routine after your consultation that tells you exactly what to use, when to use it, and in what order. Everything will be laid out for you step by step, so you won’t have to memorize anything or second-guess yourself. And if you ever get confused, you can always look back at your routine!',
			},
			{
				question:
					'What if a product recommended by Skin Groove isn’t working for me?',
				answer:
					'Let me know! That’s exactly what ongoing support is for. Everyone’s skin responds differently, and sometimes we need to adjust a product, how often you’re using it, or your routine as a whole. It’s also important to remember that some products need time and consistency before you’ll start seeing results. But that doesn’t mean you should push through irritation! I’d much rather know how your skin is responding so we can figure out whether to give it more time or make a change.',
			},
		],
	},
	{
		id: 'acne',
		title: 'Acne support & follow-ups',
		topic: 'Acne',
		questions: [
			{
				question: 'How long does it take to see results?',
				answer:
					'It depends on your starting point, goals, and consistency. Some changes may show up sooner, while concerns like acne and uneven tone often take months of steady care. We’ll go over all of this in your consultation!',
			},
			{
				question: 'Do acne clients have follow-up appointments?',
				answer:
					'Yes. Ongoing acne support is designed around regular check-ins (I call them tune-ups), usually every 2 to 3 weeks. Part of the acne clearing process is adjusting how and how often you use certain active products, and tune-ups are meant to guide and support you through each change. Tune-ups via text are also an option if we agree that a video call isn’t necessary every time.',
			},
			{
				question:
					'What if my skin gets irritated after starting a new routine?',
				answer:
					'Stop using any product that causes a concerning reaction and seek medical advice when appropriate. Purging for acne clients is expected and will be thoroughly discussed in your consultation. Feel free to reach out at any time if you are unsure if what you are experiencing is normal or not!',
			},
		],
	},
]
