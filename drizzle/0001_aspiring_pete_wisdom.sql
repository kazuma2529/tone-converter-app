CREATE TABLE `conversions` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`originalText` text NOT NULL,
	`convertedText` text NOT NULL,
	`targetAudience` varchar(64) NOT NULL,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `conversions_id` PRIMARY KEY(`id`)
);
