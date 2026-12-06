import {ArticlesArraySchema, type Article} from "../schemas";
import type {Locale} from "../i18n/translations";

// ─── Categories ───────────────────────────────────────────────────────────────

export const CATEGORIES_UK = [
	"Всі",
	"Місто",
	"Політика",
	"Суспільство",
	"Війна",
	"Надзвичайні події",
	"Кримінал",
	"Світ",
	"Економіка",
	"Інфраструктура",
	"Транспорт",
	"ЖКГ",
	"Нерухомість",
	"Спорт",
	"Культура",
	"Шоу-бізнес",
	"Здоров'я",
	"Наука",
	"Технології",
	"Авто",
	"Освіта",
	"Екологія",
	"Погода",
	"Подорожі",
	"Їжа",
	"Стиль життя",
	"Релігія",
] as const;

export const CATEGORIES_EN = [
	"All",
	"City",
	"Politics",
	"Society",
	"War",
	"Emergencies",
	"Crime",
	"World",
	"Economy",
	"Infrastructure",
	"Transport",
	"Utilities",
	"Real estate",
	"Sports",
	"Culture",
	"Showbiz",
	"Health",
	"Science",
	"Technology",
	"Auto",
	"Education",
	"Ecology",
	"Weather",
	"Travel",
	"Food",
	"Lifestyle",
	"Religion",
] as const;

export const CATEGORIES_BY_LOCALE: Record<Locale, readonly string[]> = {
	uk: CATEGORIES_UK,
	en: CATEGORIES_EN,
};

// ─── Ukrainian articles ───────────────────────────────────────────────────────

const RAW_UK = [
	{
		id: 1,
		title: "Калуш готується до святкування Дня міста: програма заходів",
		category: "Місто",
		excerpt:
			"Міська рада оголосила програму святкування Дня міста Калуша. Очікуються концерти, виставки та народні гуляння на центральній площі.",
		content:
			"Детальна програма включає виступи місцевих колективів, ярмарок народних майстрів, а також святковий феєрверк о 22:00. Вхід вільний для всіх мешканців та гостей міста.",
		author: "Марія Коваль",
		date: "2026-02-13",
		image: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=800",
		featured: true,
	},
	{
		id: 2,
		title: "У Калуші відкрили виставку «Мистецтво нескорених»",
		category: "Культура",
		excerpt:
			"У виставковій залі Калуша презентували роботи місцевих художників, присвячені незламності українського духу.",
		content:
			"Виставка триватиме до кінця березня. Представлено понад 60 робіт у техніках олії, акварелі та скульптури.",
		author: "Олена Вишнева",
		date: "2026-02-13",
		image: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800",
	},
	{
		id: 3,
		title: "ФК «Калуш» здобув вольову перемогу у важливому матчі",
		category: "Спорт",
		excerpt:
			"Калуські футболісти на домашньому стадіоні обіграли суперників з рахунком 2:1, закріпившись у лідерах турнірної таблиці.",
		content:
			"Голи забили Роман Харченко та Дмитро Сич. Команда піднялась на 2-е місце в таблиці.",
		author: "Андрій Шпорт",
		date: "2026-02-12",
		image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800",
	},
	{
		id: 4,
		title: "Завершено ремонт дорожнього покриття на вулиці Хіміків",
		category: "Інфраструктура",
		excerpt:
			"Комунальні служби прозвітували про завершення капітального ремонту ділянки дороги. Рух транспорту повністю відновлено.",
		content:
			"Загальна протяжність відремонтованої ділянки — 1,2 км. Використано сучасне асфальтне покриття з підвищеною стійкістю до морозів.",
		author: "Василь Буд",
		date: "2026-02-12",
		image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
	},
	{
		id: 5,
		title: "Калуська громада отримала нове медичне обладнання",
		category: "Здоров'я",
		excerpt:
			"Центральна лікарня міста отримала сучасні апарати ШВЛ та діагностичне устаткування від міжнародних партнерів.",
		content:
			"Серед отриманого обладнання — 4 апарати ШВЛ, 2 томографи та набори для малоінвазивної хірургії. Загальна вартість — понад 5 млн грн.",
		author: "Світлана Лікар",
		date: "2026-02-11",
		image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800",
	},
	{
		id: 6,
		title: "Місцеві підприємства збільшили обсяги виробництва на 15%",
		category: "Економіка",
		excerpt:
			"Промисловий сектор Калуша демонструє позитивну динаміку, створюючи нові робочі місця для мешканців ОТГ.",
		content:
			"За даними міської ради, у першому кварталі 2026 року зареєстровано понад 200 нових робочих місць.",
		author: "Петро Грош",
		date: "2026-02-11",
		image: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800",
	},
	{
		id: 7,
		title: "У ліцеях Калуша впроваджують нову систему харчування",
		category: "Освіта",
		excerpt:
			"Освітні заклади міста переходять на оновлене меню за рецептами Клопотенка. Перші відгуки учнів позитивні.",
		content:
			"Нове меню містить більше овочевих страв, свіжих салатів та зменшену кількість смажених страв.",
		author: "Ірина Книга",
		date: "2026-02-10",
		image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800",
	},
	{
		id: 8,
		title: "Результати моніторингу повітря: показники в нормі",
		category: "Екологія",
		excerpt:
			"Екологи провели чергові заміри якості атмосферного повітря в промислових зонах міста. Перевищень не виявлено.",
		content:
			"Рівень NO₂, SO₂ та твердих частинок PM2.5 знаходяться нижче допустимих норм ЄС.",
		author: "Олег Еко",
		date: "2026-02-10",
		image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800",
	},
	{
		id: 9,
		title: "Для калуських школярів провели змагання з робототехніки",
		category: "Освіта",
		excerpt:
			"Юні винахідники демонстрували своїх роботів та змагалися у програмуванні на базі центру технічної творчості.",
		content:
			"У конкурсі взяли участь команди з 8 шкіл міста. Переможці поїдуть на всеукраїнський етап.",
		author: "Ірина Книга",
		date: "2026-02-09",
		image: "https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=800",
	},
	{
		id: 10,
		title: "Новий парк відпочинку з'явиться у мікрорайоні «Хотінь»",
		category: "Місто",
		excerpt:
			"Розпочато проектування нової рекреаційної зони з дитячими майданчиками та алеями для прогулянок.",
		content:
			"Відкриття заплановано на літо 2027 року. Площа парку складатиме 3,5 гектара.",
		author: "Марія Коваль",
		date: "2026-02-09",
		image: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800",
	},
	{
		id: 11,
		title: "Калуські волейболісти готуються до всеукраїнського турніру",
		category: "Спорт",
		excerpt:
			"Збірна міста проводить інтенсивні тренування перед виїздом на чемпіонат, що пройде у Києві наступного тижня.",
		content:
			"Тренер команди Олексій Коваленко впевнений у добрих результатах: «Склад цього року — найсильніший за останні 5 років».",
		author: "Андрій Шпорт",
		date: "2026-02-08",
		image: "https://images.unsplash.com/photo-1592656094267-764a45160876?w=800",
	},
	{
		id: 12,
		title: "У місті планують встановити додаткові станції очистки води",
		category: "Інфраструктура",
		excerpt:
			"Влада розглядає проект модернізації водопровідної системи для забезпечення мешканців якісною питною водою.",
		content:
			"Кошторис проекту — 12 млн грн. Фінансування планується з державного та місцевого бюджетів.",
		author: "Василь Буд",
		date: "2026-02-08",
		image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=800",
	},
	{
		id: 13,
		title: "Пільгові ліки: як отримати в аптеках Калуша",
		category: "Здоров'я",
		excerpt:
			"Детальна інструкція для мешканців щодо роботи програми «Доступні ліки» та оновлений список аптек-учасників.",
		content:
			"Для отримання ліків необхідно мати е-рецепт від сімейного лікаря. Перелік аптек-учасників розширено до 12 закладів.",
		author: "Світлана Лікар",
		date: "2026-02-07",
		image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800",
	},
	{
		id: 14,
		title: "В Калуші відбувся благодійний аукціон на підтримку ЗСУ",
		category: "Культура",
		excerpt:
			"Завдяки продажу лотів від місцевих майстрів вдалося зібрати значну суму на придбання дронів для наших захисників.",
		content:
			"Зібрано понад 340 000 грн. Кошти передано фонду «Повернись живим».",
		author: "Олена Вишнева",
		date: "2026-02-07",
		image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800",
	},
	{
		id: 15,
		title: "Релокований бізнес у Калуші: успішні кейси розвитку",
		category: "Економіка",
		excerpt:
			"Аналіз роботи підприємств, що переїхали до нашого міста, та їхній вплив на наповнення місцевого бюджету.",
		content:
			"За 2025 рік до Калуша переїхало 47 підприємств, що створило близько 1 200 нових робочих місць.",
		author: "Петро Грош",
		date: "2026-02-06",
		image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800",
	},
	{
		id: 16,
		title: "Еко-акція «Чисте місто»: калушан кличуть на толоку",
		category: "Екологія",
		excerpt:
			"У суботу відбудеться масштабне прибирання берегів річки Сівка. Організатори забезпечують інвентарем усіх охочих.",
		content:
			"Збір учасників о 9:00 на набережній. Заплановано прибрати понад 3 км берегової лінії.",
		author: "Олег Еко",
		date: "2026-02-06",
		image: "https://images.unsplash.com/photo-1561549853-1541e143b16b?w=800",
	},
];

// ─── English articles ─────────────────────────────────────────────────────────

const RAW_EN = [
	{
		id: 1,
		title: "Kalush Prepares for City Day Celebrations: Full Programme",
		category: "City",
		excerpt:
			"The city council has announced the schedule for Kalush City Day. Concerts, exhibitions and folk festivities are planned on the central square.",
		content:
			"The detailed programme includes performances by local ensembles, a crafts fair and a fireworks show at 22:00. Admission is free for all residents and guests.",
		author: "Maria Koval",
		date: "2026-02-13",
		image: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=800",
		featured: true,
	},
	{
		id: 2,
		title: 'Exhibition "Art of the Unbroken" Opens in Kalush',
		category: "Culture",
		excerpt:
			"Local artists presented works dedicated to the resilience of the Ukrainian spirit at the Kalush exhibition hall.",
		content:
			"The exhibition runs until the end of March. Over 60 works in oil, watercolour and sculpture are on display.",
		author: "Olena Vyshneva",
		date: "2026-02-13",
		image: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800",
	},
	{
		id: 3,
		title: "FC Kalush Clinches a Comeback Win in a Key Match",
		category: "Sports",
		excerpt:
			"Kalush footballers beat their rivals 2-1 at home, moving to the top of the league standings.",
		content:
			"Goals were scored by Roman Kharchenko and Dmytro Sych. The team climbed to second place in the table.",
		author: "Andriy Shport",
		date: "2026-02-12",
		image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800",
	},
	{
		id: 4,
		title: "Road Resurfacing on Khimikiv Street Completed",
		category: "Infrastructure",
		excerpt:
			"Municipal services have reported the completion of major road repairs on the section. Traffic has fully resumed.",
		content:
			"The repaired section stretches 1.2 km. Modern asphalt with enhanced frost resistance was used.",
		author: "Vasyl Bud",
		date: "2026-02-12",
		image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
	},
	{
		id: 5,
		title: "Kalush Community Receives New Medical Equipment",
		category: "Health",
		excerpt:
			"The city's central hospital received modern ventilators and diagnostic equipment from international partners.",
		content:
			"The delivered equipment includes 4 ventilators, 2 CT scanners and sets for minimally invasive surgery. Total value exceeds UAH 5 million.",
		author: "Svitlana Likar",
		date: "2026-02-11",
		image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800",
	},
	{
		id: 6,
		title: "Local Businesses Boost Output by 15%",
		category: "Economy",
		excerpt:
			"Kalush's industrial sector shows positive momentum, creating new jobs for residents of the territorial community.",
		content:
			"According to city council data, more than 200 new jobs were registered in Q1 2026.",
		author: "Petro Hrosh",
		date: "2026-02-11",
		image: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800",
	},
	{
		id: 7,
		title: "New Nutrition System Rolls Out in Kalush Lyceums",
		category: "Education",
		excerpt:
			"Schools in the city are switching to an updated menu based on chef Klopotenko's recipes. Initial student feedback is positive.",
		content:
			"The new menu features more vegetable dishes, fresh salads and fewer fried items.",
		author: "Iryna Knyha",
		date: "2026-02-10",
		image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800",
	},
	{
		id: 8,
		title: "Air Quality Monitoring Results: All Indicators Within Norm",
		category: "Ecology",
		excerpt:
			"Ecologists conducted regular measurements of air quality in the city's industrial zones. No exceedances were found.",
		content:
			"Levels of NO₂, SO₂ and PM2.5 particulates remain below EU permissible limits.",
		author: "Oleh Eko",
		date: "2026-02-10",
		image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800",
	},
	{
		id: 9,
		title: "Robotics Competition Held for Kalush Schoolchildren",
		category: "Education",
		excerpt:
			"Young inventors showcased their robots and competed in programming at the technical creativity centre.",
		content:
			"Teams from 8 schools took part. Winners will advance to the national stage of the competition.",
		author: "Iryna Knyha",
		date: "2026-02-09",
		image: "https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?w=800",
	},
	{
		id: 10,
		title: "New Recreation Park to Appear in the Khotin District",
		category: "City",
		excerpt:
			"Design work has begun on a new recreational zone with playgrounds and promenades.",
		content:
			"Opening is scheduled for summer 2027. The park will cover 3.5 hectares.",
		author: "Maria Koval",
		date: "2026-02-09",
		image: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800",
	},
	{
		id: 11,
		title: "Kalush Volleyball Team Gears Up for National Tournament",
		category: "Sports",
		excerpt:
			"The city team holds intensive training sessions ahead of the championship in Kyiv next week.",
		content:
			'Coach Oleksiy Kovalenko is confident: "This year\'s squad is the strongest in the last 5 years."',
		author: "Andriy Shport",
		date: "2026-02-08",
		image: "https://images.unsplash.com/photo-1592656094267-764a45160876?w=800",
	},
	{
		id: 12,
		title: "City Plans to Install Additional Water Purification Stations",
		category: "Infrastructure",
		excerpt:
			"Authorities are reviewing a project to modernise the water supply system and ensure high-quality drinking water.",
		content:
			"Project budget: UAH 12 million, funded from state and local budgets.",
		author: "Vasyl Bud",
		date: "2026-02-08",
		image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=800",
	},
	{
		id: 13,
		title: "Subsidised Medicines: How to Get Them at Kalush Pharmacies",
		category: "Health",
		excerpt:
			'A detailed guide for residents on the "Affordable Medicines" programme and the updated list of participating pharmacies.',
		content:
			"An e-prescription from a family doctor is required. The list of participating pharmacies has been expanded to 12 locations.",
		author: "Svitlana Likar",
		date: "2026-02-07",
		image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800",
	},
	{
		id: 14,
		title: "Charity Auction in Support of the Armed Forces Held in Kalush",
		category: "Culture",
		excerpt:
			"Lots donated by local craftspeople raised a significant sum for the purchase of drones for our defenders.",
		content:
			'Over UAH 340,000 was raised. Funds were transferred to the "Come Back Alive" foundation.',
		author: "Olena Vyshneva",
		date: "2026-02-07",
		image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800",
	},
	{
		id: 15,
		title: "Relocated Businesses in Kalush: Success Stories",
		category: "Economy",
		excerpt:
			"An analysis of companies that moved to our city and their impact on the local budget.",
		content:
			"In 2025, 47 businesses relocated to Kalush, creating approximately 1,200 new jobs.",
		author: "Petro Hrosh",
		date: "2026-02-06",
		image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800",
	},
	{
		id: 16,
		title: '"Clean City" Eco Campaign: Residents Invited to Join',
		category: "Ecology",
		excerpt:
			"A large-scale clean-up of the Sivka riverbanks is taking place on Saturday. Organisers provide all equipment.",
		content:
			"Participants gather at 09:00 on the embankment. Over 3 km of riverbank is planned for clean-up.",
		author: "Oleh Eko",
		date: "2026-02-06",
		image: "https://images.unsplash.com/photo-1561549853-1541e143b16b?w=800",
	},
];

// ─── Validated exports ────────────────────────────────────────────────────────

export const MOCK_NEWS_UK: Article[] = ArticlesArraySchema.parse(RAW_UK);
export const MOCK_NEWS_EN: Article[] = ArticlesArraySchema.parse(RAW_EN);

export const MOCK_NEWS_BY_LOCALE: Record<Locale, Article[]> = {
	uk: MOCK_NEWS_UK,
	en: MOCK_NEWS_EN,
};
