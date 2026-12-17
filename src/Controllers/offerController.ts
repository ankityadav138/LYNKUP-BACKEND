// import { Request, Response } from "express";
// import { resStatus, resStatusData } from "../Responses/Response";
// import OfferModel from "../Models/offerModal";
// import mongoose from "mongoose";
// import UserModel from "../Models/UserModel";
// import influencerRating from "../Models/influencerRating";
// import BookingModel from "../Models/Booking";
// import { sendBookingCancellationEmailMailgun, sendBookingCompleteEmailMailgun } from "../utils/errorCatch";
// import { sendNotification } from "./NotificationController";
// import Wallet from "../Models/Wallet";
// import WalletTransaction from "../Models/WalletTransaction";
// import { invoiceService } from "../Services/InvoiceService";

// const MINIMUM_OFFER_AMOUNT = 20000;
// export const createOffer = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const adminId = req.user._id;
//   const {
//     name,
//     details,
//     min_reach,
//     max_booking,
//     offering,
//     offer_type,
//     offDays,
//     restro_type,
//     valid,
//     business_id,
//     instagram_reel,
//     timeId,
//     tags,
//     address,
//     location,  // NEW: Extract location data
//     min_follower,
//     hashtags,
//     content_delivery,
//     content_guidelines,
//     ending_type,
//     creator_requirement,
//   } = req.body;

//   const files = req.files;
//   const mediaFiles = files ? files.map((file: any) => file.location) : [];
//   const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
//   const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;
//   const parsedLocation = typeof location === "string" ? JSON.parse(location) : location;  // NEW

//   if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
//     resStatus(res, "false", "At least one address/location is required.");
//     return;
//   }

//   // NEW: Format locations with location details
//   const locations = parsedLocations.map((loc: any) => ({
//     type: loc.type || "Point",
//     coordinates: loc.coordinates,
//     address: loc.address || "",
//     location: parsedLocation ? {
//       state: parsedLocation.state || "",
//       city: parsedLocation.city || "",
//       pincode: parsedLocation.pincode || "",
//       address1: parsedLocation.address1 || "",
//       address2: parsedLocation.address2 || "",
//     } : undefined,
//   }));

//   if (!name || !offer_type || !business_id) {
//     resStatus(res, "false", "Name, offer_type, and business_id are required.");
//     return;
//   }
//   if (!["visite", "delivery"].includes(offer_type)) {
//     resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
//     return
//   }
//   const startDate = new Date(parsedvalid.start);
//   const endDate = new Date(parsedvalid.end);
//   if (ending_type === "days") {
//     if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
//       resStatus(
//         res,
//         "false",
//         "Invalid date format for 'valid'.start or 'valid'.end. Use YYYY-MM-DD."
//       );
//       return;
//     }
//     if (startDate > endDate) {
//       resStatus(res, "false", "Start date cannot be after end date.");
//       return;
//     }
//     const offer = await OfferModel.create({
//       adminId,
//       name,
//       business_id,
//       instagram_reel,
//       timeId,
//       tags,
//       // address:{
//       //   type: parsedLocation.type,
//       //   coordinates: parsedLocation.coordinates,
//       //   address: parsedLocation.address,
//       // },
//       address:locations,
//       min_follower,
//       restro_type,
//       hashtags,
//       content_delivery,
//       content_guidelines,
//       media: mediaFiles,
//       details: details || "",
//       offering: offering || "",
//       creator_requirement:creator_requirement || "",
//       offer_type,
//       offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//       max_booking,
//       min_reach,
//       valid: {
//         start: startDate,
//         end: endDate,
//       },
//       ending_type,
//     });
//     resStatusData(res, "success", "Offer created successfully", offer);
//   }else{
//   const offer = await OfferModel.create({
//     adminId,
//     name,
//     business_id,
//     instagram_reel,
//     timeId,
//     tags,
//     restro_type,
//     hashtags,
//     // address:{
//     //   type: parsedLocation.type,
//     //   coordinates: parsedLocation.coordinates,
//     //   address: parsedLocation.address,
//     // },
//     address:locations,
//     content_delivery,
//     content_guidelines,
//     media: mediaFiles,
//     details: details || "",
//     creator_requirement:creator_requirement || "",
//     offering: offering || "",
//     offer_type,
//     offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//     max_booking,
//     min_follower,
//     min_reach,
//     ending_type,
//   });
//   resStatusData(res, "success", "Offer created successfully", offer);
// }
// };
// export const createOfferByBusiness = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   console.log("📥 CREATE OFFER REQUEST RECEIVED");
//   console.log("👤 User ID:", req.user?._id);
//   console.log("📦 Request Body:", JSON.stringify(req.body, null, 2));
//   console.log("📁 Files:", req.files?.length || 0, "files");

//   const business_id = req.user._id;
//   const {
//     name,
//     details,
//     min_reach,
//     max_booking,
//     offering,
//     offer_type,
//     offDays,
//     creator_requirement,
//     valid,
//     instagram_reel,
//     timeId,
//     tags,
//     address,
//     location,  // NEW: Extract location data
//     min_follower,
//     hashtags,
//     content_delivery,
//     content_guidelines,
//     ending_type,
//     collaboration_type = "milestone",
//     fixed_amount,
//   } = req.body;

//   console.log("✅ Extracted Data:", {
//     name,
//     offer_type,
//     collaboration_type,
//     fixed_amount,
//     address_count: address ? (typeof address === 'string' ? 'string' : 'object') : 'none',
//     location: location ? 'present' : 'absent'
//   });

//   // Get wallet info from middleware (balance already checked)
//   const walletInfo = req.walletInfo;
//   let wallet = walletInfo?.wallet;

//   console.log("💰 Wallet Info from Middleware:", {
//     hasWalletInfo: !!walletInfo,
//     hasWallet: !!wallet,
//     walletId: wallet?._id
//   });

//   // Fallback: Get wallet if middleware didn't provide it
//   if (!wallet) {
//     console.log("⚠️ Wallet not in middleware, fetching...");
//     wallet = await Wallet.findOne({ user_id: business_id });
//   }

//   // Create wallet if doesn't exist
//   if (!wallet) {
//     console.log("🆕 Creating new wallet for user");
//     wallet = await Wallet.create({
//       user_id: business_id,
//       total_balance: 0,
//       locked_balance: 0,
//       available_balance: 0,
//     });
//   }

//   console.log("💰 Wallet Balance:", {
//     total: wallet.total_balance,
//     locked: wallet.locked_balance,
//     available: wallet.available_balance
//   });

//   const files = req.files;
//   const mediaFiles = files ? files.map((file: any) => file.location) : [];
//   const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
//   const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;
//   const parsedLocation = typeof location === "string" ? JSON.parse(location) : location;  // NEW

// console.log("📍 Parsed Locations:", parsedLocations);
// console.log("📍 Parsed Location Detail:", parsedLocation);

// if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
//   console.log("❌ Address validation failed - not an array or empty");
//   resStatus(res, "false", "At least one address/location is required.");
//   return;
// }

// const locations = parsedLocations.map((loc: any) => ({
//   type: loc.type || "Point",
//   coordinates: loc.coordinates,
//   address: loc.address || "",
//   location: parsedLocation ? {
//     state: parsedLocation.state || "",
//     city: parsedLocation.city || "",
//     pincode: parsedLocation.pincode || "",
//     address1: parsedLocation.address1 || "",
//     address2: parsedLocation.address2 || "",
//   } : undefined,
// }));

// console.log("📍 Formatted Locations with Details:", locations);

//   if (!name || !offer_type ) {
//     console.log("❌ Missing required fields:", { name: !!name, offer_type: !!offer_type });
//     resStatus(res, "false", "Name, offer_type, and business_id are required.");
//     return;
//   }
//   if (!["visite", "delivery"].includes(offer_type)) {
//     console.log("❌ Invalid offer_type:", offer_type);
//     resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
//     return;
//   }

//   console.log("✅ Basic validation passed");

//   // Validate collaboration type
//   if (collaboration_type && !["milestone", "paid"].includes(collaboration_type)) {
//     console.log("❌ Invalid collaboration_type:", collaboration_type);
//     resStatus(res, "false", "collaboration_type must be 'milestone' or 'paid'.");
//     return;
//   }

//   // Validate paid collaboration
//   if (collaboration_type === "paid") {
//     if (!fixed_amount || parseFloat(fixed_amount) <= 0) {
//       console.log("❌ Invalid fixed_amount for paid collaboration:", fixed_amount);
//       resStatus(res, "false", "Fixed amount is required and must be greater than 0 for paid collaborations.");
//       return;
//     }
//   }

//   console.log("✅ Collaboration validation passed");

//   // Calculate total lock amount
//   let totalLockAmount = MINIMUM_OFFER_AMOUNT; // ₹20,000 security deposit only
//   // creator payment ignored

//   console.log("💰 Total Lock Amount:", totalLockAmount);

//   // Check wallet balance for total amount needed
//   if (wallet.available_balance < totalLockAmount) {
//     console.log("❌ Insufficient wallet balance:", {
//       required: totalLockAmount,
//       available: wallet.available_balance,
//       shortfall: totalLockAmount - wallet.available_balance
//     });
//     resStatusData(res, "error", 
//       `Insufficient wallet balance. Required: ₹${totalLockAmount.toLocaleString("en-IN")}`,
//       {
//         code: "INSUFFICIENT_BALANCE",
//         breakdown: {
//           security_deposit: MINIMUM_OFFER_AMOUNT,
//           creator_payment: 0,
//           total_required: totalLockAmount,
//         },
//         available_balance: wallet.available_balance,
//         shortfall: totalLockAmount - wallet.available_balance,
//       }
//     );
//     return;
//   }

//   const startDate = new Date(parsedvalid.start);
//   const endDate = new Date(parsedvalid.end);
//   if (ending_type === "days") {
//     if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
//       resStatus(
//         res,
//         "false",
//         "Invalid date format for 'valid'.start or 'valid'.end. Use YYYY-MM-DD."
//       );
//       return;
//     }
//     if (startDate > endDate) {
//       resStatus(res, "false", "Start date cannot be after end date.");
//       return;
//     }

//     // Lock wallet balance BEFORE creating offer
//     try {
//       await wallet.lockAmount(totalLockAmount);

//       // Calculate withdrawal eligibility date (30 days from now)
//       const withdrawalDate = new Date();
//       withdrawalDate.setDate(withdrawalDate.getDate() + 30);

//       const offer = await OfferModel.create({
//         // adminId,
//         name,
//         business_id,
//         instagram_reel,
//         timeId,
//         tags,
//         // address:{
//         //   type: parsedLocation.type,
//         //   coordinates: parsedLocation.coordinates,
//         //   address: parsedLocation.address,
//         // },
//         address:locations,
//         min_follower,
//         // restro_type,
//         hashtags,
//         content_delivery,
//         content_guidelines,
//         media: mediaFiles,
//         details: details || "",
//         offering: offering || "",
//         creator_requirement:creator_requirement || "",
//         offer_type,
//         offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//         max_booking,
//         min_reach,
//         valid: {
//           start: startDate,
//           end: endDate,
//         },
//         ending_type,
//         collaboration_type: collaboration_type || "milestone",
//         fixed_amount: collaboration_type === "paid" ? parseFloat(fixed_amount) : 0,
//         locked_amount: totalLockAmount,
//         withdrawal_eligibility_date: withdrawalDate,
//         is_eligible_for_withdrawal: false,
//         withdrawal_requested: false,
//       });

//       // Create wallet transaction record
//       const transaction = await WalletTransaction.create({
//         wallet_id: wallet._id,
//         user_id: business_id,
//         type: "lock",
//         amount: totalLockAmount,
//         status: "completed",
//         description: collaboration_type === "paid" 
//           ? `Locked for paid collab: ${name} (₹${MINIMUM_OFFER_AMOUNT.toLocaleString()} security + ₹${fixed_amount.toLocaleString()} payment)`
//           : `Amount locked for offer: ${name}`,
//         reference_type: "offer",
//         reference_id: offer._id,
//         balance_before: wallet.available_balance + totalLockAmount,
//         balance_after: wallet.available_balance,
//       });

//       // Get user details and send invoice
//       const user = await UserModel.findById(business_id);
//       if (user && user.email) {
//         const gstAmount = collaboration_type === "paid" 
//           ? Math.round((parseFloat(fixed_amount) * 18) / 100)
//           : 0;

//         invoiceService.sendWalletDeductionInvoice({
//           transactionId: transaction._id.toString(),
//           userName: `${user.firstName} ${user.lastName || ""}`.trim(),
//           userEmail: user.email,
//           amount: totalLockAmount,
//           purpose: collaboration_type === "paid" 
//             ? "Paid Collaboration - Offer Creation"
//             : "Offer Security Deposit",
//           description: collaboration_type === "paid"
//             ? `Security deposit ₹${MINIMUM_OFFER_AMOUNT.toLocaleString()} + Creator payment ₹${fixed_amount.toLocaleString()} (GST 18% = ₹${gstAmount.toLocaleString()})`
//             : `Security deposit locked for creating offer: ${name}. Will be released after 30 days.`,
//           offerId: offer._id.toString(),
//           offerName: name,
//           remainingBalance: wallet.available_balance,
//           company: "LYNKUP",
//         }).catch(err => console.error("Failed to send invoice:", err));
//       }

//       console.log("✅ Offer created successfully (days mode):", offer._id);
//       console.log("💰 Updated Wallet Balance:", {
//         total: wallet.total_balance,
//         locked: wallet.locked_balance,
//         available: wallet.available_balance
//       });

//       resStatusData(res, "success", "Offer created successfully by business", {
//         offer,
//         wallet_balance: {
//           total_balance: wallet.total_balance,
//           available_balance: wallet.available_balance,
//           locked_balance: wallet.locked_balance,
//         },
//       });
//     } catch (error: any) {
//       console.error("❌ Error creating offer (days mode):", error);
//       console.error("❌ Error Stack:", error.stack);
//       resStatusData(res, "error", error.message, null);
//       return;
//     }
//   }else{
//     // Lock wallet balance BEFORE creating offer (ending_type = "booking")
//     try {
//       await wallet.lockAmount(totalLockAmount);

//       // Calculate withdrawal eligibility date (30 days from now)
//       const withdrawalDate = new Date();
//       withdrawalDate.setDate(withdrawalDate.getDate() + 30);

//       const offer = await OfferModel.create({
//         // adminId,
//         name,
//         business_id,
//         instagram_reel,
//         timeId,
//         tags,
//         // restro_type,
//         // address:{
//         //   type: parsedLocation.type,
//         //   coordinates: parsedLocation.coordinates,
//         //   address: parsedLocation.address,
//         // },
//         address:locations,
//         hashtags,
//         content_delivery,
//         content_guidelines,
//         media: mediaFiles,
//         details: details || "",
//         offering: offering || "",
//         creator_requirement:creator_requirement || "",
//         offer_type,
//         offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//         max_booking,
//         min_follower,
//         min_reach,
//         ending_type,
//         collaboration_type: collaboration_type || "milestone",
//         fixed_amount: collaboration_type === "paid" ? parseFloat(fixed_amount) : 0,
//         locked_amount: totalLockAmount,
//         withdrawal_eligibility_date: withdrawalDate,
//         is_eligible_for_withdrawal: false,
//         withdrawal_requested: false,
//       });

//       // Create wallet transaction record
//       const transactionDescription = collaboration_type === "paid"
//         ? `Locked for paid collaboration offer: ${name} (₹20,000 security + ₹${fixed_amount} payment)`
//         : `Locked for milestone-based offer: ${name}`;

//       await WalletTransaction.create({
//         wallet_id: wallet._id,
//         user_id: business_id,
//         type: "lock",
//         amount: totalLockAmount,
//         status: "completed",
//         description: transactionDescription,
//         reference_type: "offer",
//         reference_id: offer._id,
//         balance_before: wallet.available_balance + totalLockAmount,
//         balance_after: wallet.available_balance,
//       });

//       resStatusData(res, "success", "Offer created successfully by business", {
//         offer,
//         wallet_balance: {
//           total_balance: wallet.total_balance,
//           available_balance: wallet.available_balance,
//           locked_balance: wallet.locked_balance,
//         },
//       });
//     } catch (error: any) {
//       resStatusData(res, "error", error.message, null);
//       return;
//     }
//   }
// };
// export const showOfferAdmin = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const { page = 1, limit = 10, search } = req.query;
//   const userId = req.user._id;
//   const userType = req.user.userType;
//   try {
//     const pageNumber = parseInt(page as string, 10);
//     const limitNumber = parseInt(limit as string, 10);
//     const matchCondition: any = {
//       "userDetails.userType" : "business",
//       isdeleted: false,
//       ...(userType === "business" && { business_id: userId }),
//     };

//     if (search) {
//       matchCondition.$or = [
//         { name: { $regex: new RegExp(search as string, "i") } },
//         { offer_type: { $regex: new RegExp(search as string, "i") } },
//       ];
//     }

//     const offers = await OfferModel.aggregate([
//       {
//         $lookup: {
//           from: "users",
//           localField: "business_id",
//           foreignField: "_id",
//           as: "userDetails",
//         },
//       },
//       {
//         $unwind: "$userDetails",
//       },
//       {
//         $match: matchCondition,
//       },
//       {
//         $lookup: {
//           from: "foodtimings",
//           localField: "timeId",
//           foreignField: "_id",
//           as: "foodTimings",
//         },
//       },
//       {
//         $lookup: {
//           from: "bookings",
//           localField: "_id",
//           foreignField: "offerId",
//           as: "bookings",
//         },
//       },
//       {
//         $addFields: {
//           noOfBookings: { $size: "$bookings" }, // Count number of bookings per offer
//         },
//       },
//       {
//         $sort: { createdAt: -1 },
//       },
//       { $skip: (pageNumber - 1) * limitNumber },
//       { $limit: limitNumber },
//       {
//         $project: {
//           _id: 1,
//           name: 1,
//           offer_type: 1,
//           timeId: 1,
//           media: 1,
//           creator_requirement: 1,
//           instagram_reel: 1,
//           offDays: 1,
//           hashtags: 1,
//           tags: 1,
//           content_delivery: 1,
//           content_guidelines: 1,
//           address: 1,
//           createdAt: 1,
//           updatedAt: 1,
//           offering: 1,
//           noOfBookings: 1,
//           details: 1,
//           isdeleted: 1,
//           max_booking: 1,
//           ending_type: 1,
//           status:1,
//           min_reach: 1,
//           valid: 1,
//           restro_type: 1,
//           min_follower: 1 ,
//           foodTimings: 1,
//           userDetails: {
//             _id: 1,
//             location: 1,
//             name: 1,
//             userType: 1,
//             email: 1,
//             firstName: 1,
//             lastName: 1,
//             profileImage: 1,
//           },
//         },
//       },
//     ]);

//     const totalOffers = await OfferModel.aggregate([
//       {
//         $lookup: {
//           from: "users",
//           localField: "business_id",
//           foreignField: "_id",
//           as: "userDetails",
//         },
//       },
//       {
//         $unwind: "$userDetails",
//       },
//       {
//         $match: matchCondition,
//       },
//       { $count: "totalOffers" },
//     ]);

//     const response = {
//       totalOffers: totalOffers.length > 0 ? totalOffers[0].totalOffers : 0,
//       currentPage: pageNumber,
//       totalPages: Math.ceil(
//         (totalOffers.length > 0 ? totalOffers[0].totalOffers : 0) / limitNumber
//       ),
//       offers,
//     };

//     resStatusData(res, "success", "Offers retrieved successfully", response);
//   } catch (error) {
//     console.error("Error fetching offers for admin/business:", error);
//     resStatus(res, "false", "Failed to fetch offers");
//   }
// };
// // export const showOfferUser = async (
// //   req: Request | any,
// //   res: Response
// // ): Promise<void> => {
// //   const userId = req.user._id;
// //   // const { page = 1, limit = 10, search,startDate, endDate} = req.query;
// //   const { page = 1, limit = 10, search, selectedDate } = req.query;
// //   const { latitude, longitude } = req.body;
// // console.log("============",latitude,longitude)
// //   if (!latitude || !longitude) {
// //     resStatus(
// //       res,
// //       "false",
// //       "Coordinates (latitude and longitude) are required"
// //     );
// //     return
// //   }
// //   try {
// //     function normalizeAddress(rawAddress: any): object {
// //       if (Array.isArray(rawAddress)) {
// //         return rawAddress[0] || {};
// //       } else if (typeof rawAddress === "string") {
// //         try {
// //           const parsed = JSON.parse(rawAddress);
// //           return typeof parsed === "object" && parsed !== null ? parsed : { full: rawAddress };
// //         } catch {
// //           return { full: rawAddress };
// //         }
// //       } else if (typeof rawAddress === "object" && rawAddress !== null) {
// //         return rawAddress;
// //       }
// //       return {};
// //     }

// //     const pageNumber = parseInt(page as string, 10);
// //     const limitNumber = parseInt(limit as string, 10);

// //     const currentUser = await UserModel.findById(userId).select("businessDiscovery insights");
// //     const userFollowers = currentUser?.businessDiscovery?.followers_count || 0;
// //     const userReach = currentUser?.insights?.reach || 0;
// //     // Find nearby businesses
// //     const nearbyBusinesses = await UserModel.find({
// //       userType: "business",
// //       "location.coordinates": {
// //         $near: {
// //           $geometry: { type: "Point", coordinates: [longitude, latitude] },
// //           $maxDistance: 100000,
// //         },
// //       },
// //     }).select("_id");

// //     const businessIds = nearbyBusinesses.map((business) => business._id);
// //     const bookedOffers = await BookingModel.find({ userId }).select("offerId");
// //     const bookedOfferIds = bookedOffers.map((booking) => booking.offerId);
// //     let dateFilter: any = {};
// // if (selectedDate) {
// //   const selected = new Date(new Date(selectedDate as string).toDateString());
// //   dateFilter = {
// //     "valid.start": { $lte: selected },
// //     "valid.end": { $gte: selected },
// //   };
// // }

// //     const offers = await OfferModel.aggregate([
// //       {
// //         $match: {
// //           business_id: { $in: businessIds },
// //           _id: { $nin: bookedOfferIds },
// //           isdeleted: false,
// //           status: "live",
// //           ...dateFilter,
// //           ...(search
// //             ? {
// //                 $or: [
// //                   { name: { $regex: new RegExp(search as string, "i") } },
// //                   { offer_type: { $regex: new RegExp(search as string, "i") } },
// //                 ],
// //               }
// //             : {}),
// //         },
// //       },


// //       {
// //         $lookup: {
// //           from: "bookings",
// //           localField: "_id",
// //           foreignField: "offerId",
// //           as: "bookings",
// //         },
// //       },
// //       {
// //         $addFields: {
// //           acceptedBookings: {
// //             $size: {
// //               $filter: {
// //                 input: { $ifNull: ["$bookings", []] }, // 👈 this avoids null input
// //                 as: "booking",
// //                 cond: { $eq: ["$$booking.status", "accepted"] },
// //               },
// //             },
// //           },
// //         },
// //       },

// //       // {
// //       //   $match: {
// //       //     $expr: { $lt: ["$acceptedBookings", "$max_booking"] },
// //       //   },
// //       // },
// //       {
// //         $match: {
// //           $expr: {
// //             $or: [
// //               {
// //                 $and: [
// //                   { $ne: ["$max_booking", null] },
// //                   { $lt: ["$acceptedBookings", "$max_booking"] }
// //                 ]
// //               },
// //               {
// //                 $or: [
// //                   { $eq: ["$max_booking", null] },
// //                   { $not: ["$max_booking"] }
// //                 ]
// //               }
// //             ]
// //           }
// //         }
// //       }

// //       ,

// //       {
// //         $lookup: {
// //           from: "foodtimings",
// //           localField: "timeId",
// //           foreignField: "_id",
// //           as: "foodTimings",
// //         },
// //       },
// //       {
// //         $lookup: {
// //           from: "users",
// //           localField: "business_id",
// //           foreignField: "_id",
// //           as: "userDetails",
// //         },
// //       },
// //       { $unwind: "$userDetails" },
// //       { $sort: { createdAt: -1 } },
// //     ]);
// //     // if (selectedDate) {
// //     //   const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });

// //     //   const filteredOffers = offers.filter((offer: any) => {
// //     //     const minFollower = offer.min_follower || 0;
// //     //     const minReach = offer.min_reach || 0;

// //     //     const isOffDay = offer.offDays?.includes(selectedDay);

// //     //     return (
// //     //       userFollowers >= minFollower &&
// //     //       userReach >= minReach &&
// //     //       !isOffDay
// //     //     );
// //     //   });

// //     //   // Pagination after filtering
// //     //   const paginatedOffers = filteredOffers.slice(
// //     //     (pageNumber - 1) * limitNumber,
// //     //     pageNumber * limitNumber
// //     //   );

// //     //   const response = {
// //     //     totalOffers: filteredOffers.length,
// //     //     currentPage: pageNumber,
// //     //     totalPages: Math.ceil(filteredOffers.length / limitNumber),
// //     //     offers: paginatedOffers,
// //     //   };

// //     //   resStatusData(res, "success", "Offers retrieved successfully", response);
// //     //   return; // ✅ Now safe to return after sending response
// //     // }
// //     if (selectedDate) {
// //       const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });

// //       // Filter offers based on follower/reach/offDay
// //       const filteredOffers = offers.filter((offer: any) => {
// //         const minFollower = offer.min_follower || 0;
// //         const minReach = offer.min_reach || 0;
// //         const isOffDay = selectedDay ? offer.offDays?.includes(selectedDay) : false;

// //         return (
// //           userFollowers >= minFollower &&
// //           userReach >= minReach &&
// //           !isOffDay
// //         );
// //       });

// //       const normalizedOffers = filteredOffers.map((offer: any) => {
// //         // Normalize userDetails.address
// //         const rawUserAddress = offer?.userDetails?.address;
// //         if (Array.isArray(rawUserAddress)) {
// //           offer.userDetails.address = rawUserAddress[0] || {};
// //         } else if (typeof rawUserAddress === "string") {
// //           try {
// //             const parsed = JSON.parse(rawUserAddress);
// //             offer.userDetails.address = (typeof parsed === "object" && parsed !== null) ? parsed : { full: rawUserAddress };
// //           } catch {
// //             offer.userDetails.address = { full: rawUserAddress };
// //           }
// //         } else if (typeof rawUserAddress === "object" && rawUserAddress !== null) {
// //           offer.userDetails.address = rawUserAddress;
// //         } else {
// //           offer.userDetails.address = {};
// //         }

// //         // ✅ Normalize offer-level address
// //         const rawOfferAddress = offer?.address;
// //         if (Array.isArray(rawOfferAddress)) {
// //           offer.address = rawOfferAddress[0] || {};
// //         } else if (typeof rawOfferAddress === "string") {
// //           try {
// //             const parsed = JSON.parse(rawOfferAddress);
// //             offer.address = (typeof parsed === "object" && parsed !== null) ? parsed : { full: rawOfferAddress };
// //           } catch {
// //             offer.address = { full: rawOfferAddress };
// //           }
// //         } else if (typeof rawOfferAddress === "object" && rawOfferAddress !== null) {
// //           offer.address = rawOfferAddress;
// //         } else {
// //           offer.address = {};
// //         }

// //         return offer;
// //       });

// //     }


// //     // const filteredOffers = offers.filter((offer: any) => {
// //     //   const minFollower = offer.min_follower || 0;
// //     //   const minReach = offer.min_reach || 0;
// //     //   return userFollowers >= minFollower && userReach >= minReach;
// //     // });

// //     // // Pagination after filtering
// //     // const paginatedOffers = filteredOffers.slice(
// //     //   (pageNumber - 1) * limitNumber,
// //     //   pageNumber * limitNumber
// //     // );

// //     // const response = {
// //     //   totalOffers: filteredOffers.length,
// //     //   currentPage: pageNumber,
// //     //   totalPages: Math.ceil(filteredOffers.length / limitNumber),
// //     //   offers: paginatedOffers,
// //     // };

// //     // resStatusData(res, "success", "Offers retrieved successfully", response);

// //     const filteredOffers = offers.filter((offer: any) => {
// //       const minFollower = offer.min_follower || 0;
// //       const minReach = offer.min_reach || 0;
// //       return userFollowers >= minFollower && userReach >= minReach;
// //     });

// //     // ✅ Normalize `offer.address` and `userDetails.address`
// //     const normalizedOffers = filteredOffers.map((offer: any) => {
// //       // Normalize userDetails.address
// //       const rawUserAddress = offer?.userDetails?.address;
// //       if (Array.isArray(rawUserAddress)) {
// //         offer.userDetails.address = rawUserAddress[0] || {};
// //       } else if (typeof rawUserAddress === "string") {
// //         try {
// //           const parsed = JSON.parse(rawUserAddress);
// //           offer.userDetails.address =
// //             typeof parsed === "object" && parsed !== null ? parsed : { full: rawUserAddress };
// //         } catch {
// //           offer.userDetails.address = { full: rawUserAddress };
// //         }
// //       } else if (typeof rawUserAddress === "object" && rawUserAddress !== null) {
// //         offer.userDetails.address = rawUserAddress;
// //       } else {
// //         offer.userDetails.address = {};
// //       }

// //       // Normalize offer.address
// //       const rawOfferAddress = offer?.address;
// //       if (Array.isArray(rawOfferAddress)) {
// //         offer.address = rawOfferAddress[0] || {};
// //       } else if (typeof rawOfferAddress === "string") {
// //         try {
// //           const parsed = JSON.parse(rawOfferAddress);
// //           offer.address =
// //             typeof parsed === "object" && parsed !== null ? parsed : { full: rawOfferAddress };
// //         } catch {
// //           offer.address = { full: rawOfferAddress };
// //         }
// //       } else if (typeof rawOfferAddress === "object" && rawOfferAddress !== null) {
// //         offer.address = rawOfferAddress;
// //       } else {
// //         offer.address = {};
// //       }

// //       return offer;
// //     });

// //     // Pagination
// //     const paginatedOffers = normalizedOffers.slice(
// //       (pageNumber - 1) * limitNumber,
// //       pageNumber * limitNumber
// //     );

// //     // Response
// //     const response = {
// //       totalOffers: normalizedOffers.length,
// //       currentPage: pageNumber,
// //       totalPages: Math.ceil(normalizedOffers.length / limitNumber),
// //       offers: paginatedOffers,
// //     };

// //     resStatusData(res, "success", "Offers retrieved successfully", response);


// //   } catch (error) {
// //     console.error("Error fetching offers:", error);
// //     resStatus(res, "false", "Failed to fetch offers");
// //   }
// // };
// function formatIndianNumber(x:any) {
//   return Number(x).toLocaleString('en-US');
// }

// /**
//  * Show Offers to Creators (User)
//  * 
//  * Shows all offers across India to creators with optional location-based filtering.
//  * Creators from any city/state can view all offers and filter by location.
//  * 
//  * Route: POST /user/showOfferUser
//  * Auth: userMiddleware (JWT token required)
//  * 
//  * Request Body:
//  * - latitude: number (optional) - For proximity-based sorting
//  * - longitude: number (optional) - For proximity-based sorting
//  * 
//  * Query Parameters:
//  * - page: number (default: 1) - Pagination page number
//  * - limit: number (default: 10) - Results per page
//  * - search: string (optional) - Search by offer name or type
//  * - selectedDate: string (optional) - Filter by specific date (YYYY-MM-DD)
//  * - city: string (optional) - Filter by business city (case-insensitive)
//  * - state: string (optional) - Filter by business state (case-insensitive)
//  * 
//  * Response:
//  * - All live offers from filtered businesses
//  * - Each offer includes lock status based on creator's followers/reach
//  * - lock_reason explains why offer is locked (if applicable)
//  * 
//  * Lock Logic:
//  * - Locked if creator doesn't meet min_follower requirement
//  * - Locked if creator doesn't meet min_reach requirement
//  * - Locked if selectedDate falls on offer's offDay
//  * 
//  * Examples:
//  * - Mumbai creator viewing Delhi offers: ✅ Allowed
//  * - Filter by city: ?city=Mumbai
//  * - Filter by state: ?state=Maharashtra
//  * - Filter by both: ?city=Mumbai&state=Maharashtra
//  * - Search + location: ?search=brunch&city=Delhi
//  */
// export const showOfferUser = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const userId = req.user._id;
//   const { page = 1, limit = 10, search, selectedDate, city, state } = req.query;
//   const { latitude, longitude } = req.body;

//   try {
//     const pageNumber = parseInt(page as string, 10);
//     const limitNumber = parseInt(limit as string, 10);

//     const currentUser = await UserModel.findById(userId).select("businessDiscovery insights");
//     const userFollowers = currentUser?.businessDiscovery?.followers_count || 0;
//     const userReach = currentUser?.insights?.reach || 0;

//     // Build business filter based on location preferences
//     let businessFilter: any = { userType: "business" };

//     // Optional city/state filtering
//     if (city) {
//       businessFilter.city = { $regex: new RegExp(city as string, "i") };
//     }
//     if (state) {
//       businessFilter["manual_location.state"] = { $regex: new RegExp(state as string, "i") };
//     }

//     // If latitude/longitude provided, prioritize nearby businesses (optional sorting, not filtering)
//     let businesses;
//     if (latitude && longitude) {
//       businesses = await UserModel.find({
//         ...businessFilter,
//         "location.coordinates": {
//           $near: {
//             $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
//             $maxDistance: 1000000, // 1000km - much larger radius to show more offers
//           },
//         },
//       }).select("_id");
//     } else {
//       // Show all businesses across India when no location provided
//       businesses = await UserModel.find(businessFilter).select("_id");
//     }

//     const businessIds = businesses.map((business) => business._id);
//     const bookedOffers = await BookingModel.find({ userId }).select("offerId");
//     const bookedOfferIds = bookedOffers.map((booking) => booking.offerId);
//     let dateFilter: any = {};
// if (selectedDate) {
//   const selected = new Date(new Date(selectedDate as string).toDateString());
//   dateFilter = {
//     "valid.start": { $lte: selected },
//     "valid.end": { $gte: selected },
//   };
// }

//     const offers = await OfferModel.aggregate([
//       {
//         $match: {
//           business_id: { $in: businessIds },
//           _id: { $nin: bookedOfferIds },
//           isdeleted: false,
//           status: "live",
//           ...dateFilter,
//           ...(search
//             ? {
//                 $or: [
//                   { name: { $regex: new RegExp(search as string, "i") } },
//                   { offer_type: { $regex: new RegExp(search as string, "i") } },
//                 ],
//               }
//             : {}),
//         },
//       },


//       {
//         $lookup: {
//           from: "bookings",
//           localField: "_id",
//           foreignField: "offerId",
//           as: "bookings",
//         },
//       },
//       {
//         $addFields: {
//           acceptedBookings: {
//             $size: {
//               $filter: {
//                 input: { $ifNull: ["$bookings", []] }, // 👈 this avoids null input
//                 as: "booking",
//                 cond: { $eq: ["$$booking.status", "accepted"] },
//               },
//             },
//           },
//         },
//       },

//       // {
//       //   $match: {
//       //     $expr: { $lt: ["$acceptedBookings", "$max_booking"] },
//       //   },
//       // },
//       {
//         $match: {
//           $expr: {
//             $or: [
//               {
//                 $and: [
//                   { $ne: ["$max_booking", null] },
//                   { $lt: ["$acceptedBookings", "$max_booking"] }
//                 ]
//               },
//               {
//                 $or: [
//                   { $eq: ["$max_booking", null] },
//                   { $not: ["$max_booking"] }
//                 ]
//               }
//             ]
//           }
//         }
//       }

//       ,

//       {
//         $lookup: {
//           from: "foodtimings",
//           localField: "timeId",
//           foreignField: "_id",
//           as: "foodTimings",
//         },
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "business_id",
//           foreignField: "_id",
//           as: "userDetails",
//         },
//       },
//       { $unwind: "$userDetails" },
//       { $sort: { createdAt: -1 } },
//     ]);
//     if (selectedDate) {
//       const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });
//       const offersWithLock = offers.map((offer: any) => {
//         const minFollower = offer.min_follower || 0;
//         const minReach = offer.min_reach || 0;
//         const isOffDay = selectedDay ? offer.offDays?.includes(selectedDay) : false;

//         const meetsFollower = userFollowers >= minFollower;
//         const meetsReach = userReach >= minReach;
//   const formattedMinFollower = minFollower > 900 ? formatIndianNumber(minFollower) : minFollower;
// const formattedMinReach = minReach > 900 ? formatIndianNumber(minReach) : minReach;
//         const locked = !(meetsFollower && meetsReach && !isOffDay);
//         let lock_reason = null;
//         if (locked) {
//           if (!meetsFollower && !meetsReach) {
//             lock_reason = `You need at least ${formattedMinFollower} followers and ${formattedMinReach} reach to unlock the offer`;
//           } else if (!meetsFollower) {
//             lock_reason = `You need at least ${formattedMinFollower} followers to unlock the offer`;
//           } else if (!meetsReach) {
//             lock_reason = `You need at least ${formattedMinReach} reach to unlock the offer`;
//           }
//         }

//         return {
//           ...offer,
//           lock: locked,
//           lock_reason,
//         };
//       });
//       const allOffersLocked = offersWithLock.length > 0 && offersWithLock.every((offer: any) => offer.lock);
//       const paginatedOffers = offersWithLock.slice(
//         (pageNumber - 1) * limitNumber,
//         pageNumber * limitNumber
//       );

//       const response = {
//         totalOffers: offersWithLock.length,
//         currentPage: pageNumber,
//         totalPages: Math.ceil(offersWithLock.length / limitNumber),
//         offers: paginatedOffers,
//       };

//       if (allOffersLocked) {
//         resStatusData(res, "success", "All nearby offers are locked. You need more followers or reach to unlock them.", response);
//       } else {
//         resStatusData(res, "success", "Offers retrieved successfully", response);
//       }
//       return; 
//     }

//      const offersWithLock = offers.map((offer: any) => {
//       const minFollower = offer.min_follower || 0;
//       const minReach = offer.min_reach || 0;
//       // const isOffDay = selectedDay ? offer.offDays?.includes(selectedDay) : false;

//       const meetsFollower = userFollowers >= minFollower;
//       const meetsReach = userReach >= minReach;
//       const formattedMinFollower = minFollower > 900 ? formatIndianNumber(minFollower) : minFollower;
//       const formattedMinReach = minReach > 900 ? formatIndianNumber(minReach) : minReach;

//       const locked = !(meetsFollower && meetsReach );
//       let lock_reason = null;
//       if (locked) {
//         if (!meetsFollower && !meetsReach) {
//           lock_reason = `You need at least ${formattedMinFollower} followers and ${formattedMinReach} reach to unlock the offer`;
//         } else if (!meetsFollower) {
//           lock_reason = `You need at least ${formattedMinFollower} followers to unlock the offer`;
//         } else if (!meetsReach) {
//           lock_reason = `You need at least ${formattedMinReach} reach to unlock the offer`;
//         }
//       }

//       return {
//         ...offer,
//         lock: locked,
//         lock_reason,
//       };
//     });
//     const allOffersLocked = offersWithLock.length > 0 && offersWithLock.every((offer: any) => offer.lock);
//     // Pagination after setting lock flag
//     const paginatedOffers = offersWithLock.slice(
//       (pageNumber - 1) * limitNumber,
//       pageNumber * limitNumber
//     );

//     const response = {
//       totalOffers: offersWithLock.length,
//       currentPage: pageNumber,
//       totalPages: Math.ceil(offersWithLock.length / limitNumber),
//       offers: paginatedOffers,
//     };

//     if (allOffersLocked) {
//       resStatusData(res, "success", "All nearby offers are locked. You need more followers or reach to unlock them.", response);
//     } else {
//       resStatusData(res, "success", "Offers retrieved successfully", response);
//     }
//   } catch (error) {
//     console.error("Error fetching offers:", error);
//     resStatus(res, "false", "Failed to fetch offers");
//   }
// };

// export const editOffer = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const { offerId } = req.query;
//   const {
//     name,
//     details,
//     min_reach,
//     max_booking,
//     restro_type,
//     offering,
//     address,
//     offer_type,
//     creator_requirement,
//     offDays,
//     valid,
//     min_follower,
//     business_id,
//     instagram_reel,
//     timeId,
//     tags,
//     hashtags,
//     content_delivery,
//     content_guidelines,
//     ending_type,
//     status,
//   } = req.body;

//   const files = req.files;
//   const mediaFiles = files ? files.map((file: any) => file.location) : [];
//   const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
//   // const parsedLocation =
//   //   typeof address === "string" ? JSON.parse(address) : address;
//   const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

// // if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
// //   resStatus(res, "false", "At least one address/location is required.");
// //   return;
// // }

// const locations = parsedLocations.map((loc: any) => ({
//   type: loc.type || "Point",
//   coordinates: loc.coordinates,
//   address: loc.address || "",
// }));
//   if (!offerId) {
//     resStatus(res, "false", "Offer ID is required.");
//     return;
//   }

//  else if (!["visite", "delivery"].includes(offer_type)) {
//     resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
//     return;
//   }
// else{
//   const existingOffer = await OfferModel.findById(offerId);
//   if (!existingOffer) {
//     resStatus(res, "false", "Offer not found.");
//     return;
//   }
//   const startDate = new Date(parsedvalid.start);
//   const endDate = new Date(parsedvalid.end);
//   const combinedMedia = [...(existingOffer.media || []), ...mediaFiles];
//   const updatedOffer = await OfferModel.findByIdAndUpdate(
//     offerId,
//     {
//       name,
//       details,
//       min_reach,
//       max_booking,
//       offering,
//       restro_type,
//       offer_type,
//       creator_requirement,
//       offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//       // address:{
//       //   type: parsedLocation.type,
//       //   coordinates: parsedLocation.coordinates,
//       //   address: parsedLocation.address,
//       // },
//       address:locations,
//       valid: {
//         start: startDate,
//         end: endDate,
//       },
//       min_follower,
//       business_id,
//       instagram_reel,
//       timeId,
//       tags,
//       hashtags,
//       content_delivery,
//       content_guidelines,
//       ending_type,
//       status,
//       ...(mediaFiles.length > 0 && { media: combinedMedia }),
//     },
//     { new: true }
//   );

//   if (!updatedOffer) {
//     resStatus(res, "false", "Offer not found.");
//     return;
//   }
// else{
//   resStatusData(res, "success", "Offer updated successfully", updatedOffer);
// }
// }
// };
// export const editOfferByBusiness = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const business_id = req.user._id;
//   const { offerId } = req.query;
//   const {
//     name,
//     details,
//     min_reach,
//     max_booking,
//     // restro_type,
//     offering,
//     address,
//     offer_type,
//     offDays,
//     valid,
//     min_follower,
//     // business_id,
//     instagram_reel,
//     creator_requirement,
//     timeId,
//     tags,
//     hashtags,
//     content_delivery,
//     content_guidelines,
//     ending_type,
//     status,
//   } = req.body;

//   const files = req.files;
//   const mediaFiles = files ? files.map((file: any) => file.location) : [];
//   const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
//   // const parsedLocation =
//   //   typeof address === "string" ? JSON.parse(address) : address;
//   const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

// // if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
// //   resStatus(res, "false", "At least one address/location is required.");
// //   return;
// // }

// const locations = parsedLocations.map((loc: any) => ({
//   type: loc.type || "Point",
//   coordinates: loc.coordinates,
//   address: loc.address || "",
// }));
//   if (!offerId) {
//     resStatus(res, "false", "Offer ID is required.");
//     return;
//   }
//  else if (!["visite", "delivery"].includes(offer_type)) {
//     resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
//     return;
//   }
// else{
//   const startDate = new Date(parsedvalid.start);
//   const endDate = new Date(parsedvalid.end);
//   const updatedOffer = await OfferModel.findByIdAndUpdate(
//     offerId,
//     {
//       name,
//       details,
//       min_reach,
//       max_booking,
//       offering,
//       // restro_type,
//       offer_type,
//       creator_requirement,
//       offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
//       // address:{
//       //   type: parsedLocation.type,
//       //   coordinates: parsedLocation.coordinates,
//       //   address: parsedLocation.address,
//       // },
//       address:locations,
//       valid: {
//         start: startDate,
//         end: endDate,
//       },
//       min_follower,
//       business_id,
//       instagram_reel,
//       timeId,
//       tags,
//       hashtags,
//       content_delivery,
//       content_guidelines,
//       ending_type,
//       status,
//       ...(mediaFiles.length > 0 && { media: mediaFiles }),
//     },
//     { new: true }
//   );

//   if (!updatedOffer) {
//     resStatus(res, "false", "Offer not found.");
//     return;
//   }
// else{
//   resStatusData(res, "success", "Offer updated successfully", updatedOffer);
// }
// }
// };
// export const deleteOffer = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const { offerId } = req.query;
//   if (!offerId) {
//     resStatus(res, "false", "Offer ID is required.");
//   } else {
//     const updatedOffer = await OfferModel.findByIdAndUpdate(
//       offerId,
//       {
//         isdeleted: true,
//       },
//       { new: true }
//     );
//     if (!updatedOffer) {
//       resStatus(res, "false", "Offer not found.");
//     }
//     resStatusData(res, "success", "Offer deleted successfully", updatedOffer);
//   }
// };
// export const showOfferByID = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.query;
//     if (!id) {
//       resStatus(res, "false", "Offer ID is required.");
//     }
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       resStatus(res, "false", "Invalid Offer ID format.");
//     }
//     const offerData = await OfferModel.aggregate([
//       {
//         $match: { _id: new mongoose.Types.ObjectId(id) },
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "adminId",
//           foreignField: "_id",
//           as: "adminDetails",
//         },
//       },
//       {
//         $unwind: {
//           path: "$adminDetails",
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//       {
//         $lookup: {
//           from: "foodtimings",
//           localField: "adminId",
//           foreignField: "userId",
//           as: "foodTimings",
//         },
//       },
//       {
//         $project: {
//           _id: 1,
//           name: 1,
//           media: 1,
//           offDays: 1,
//           offering: 1,
//           details: 1,
//           offer_type: 1,
//           business_id: 1,
//           instagram_reel: 1,
//           tags: 1,
//           hashtags: 1,
//           content_delivery: 1,
//           content_guidelines: 1,
//           foodTimings: 1,
//         },
//       },
//     ]);
//     if (!offerData.length) {
//       resStatus(res, "false", "No offer found with the provided ID.");
//     }
//     const response = {
//       offer: offerData[0],
//     };
//     resStatusData(res, "success", "Offer retrieved successfully.", response);
//   } catch (error) {
//     console.error("Error fetching offer:", error);
//     resStatus(res, "false", "An error occurred while fetching data.");
//   }
// };
// export const Feedback = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const userId = req.user._id;
//   const { bookingId, appFeedback, restroFeedback } = req.body;
//   if (!bookingId) {
//     resStatus(res, "false", "Booking ID is required.");
//     return;
//   } else {
//     const bookingExists = await BookingModel.findById(bookingId);
//     if (!bookingExists) {
//       resStatus(res, "false", "Booking not found.");
//       return;
//     } else if (!appFeedback && !restroFeedback) {
//       resStatus(
//         res,
//         "false",
//         "At least one feedback field (app or restaurant) is required."
//       );
//       return;
//     } else {
//       const newFeedback = new influencerRating({
//         influencerId: userId,
//         bookingId,
//         appFeedback,
//         restroFeedback,
//         feedbackStatus:true,
//         feedbackType:'admin',
//       });
//       await newFeedback.save();
//      const updatedBooking = await BookingModel.findByIdAndUpdate(
//         bookingId,
//         { review: true,
//           status:"past"
//          },
//         { new: true }
//       );
//       const resId = updatedBooking?.restoId;
//       const offId = updatedBooking?.offerId;
//       const offer = await UserModel.findById(offId);
//       const restoUser = await UserModel.findById(resId);
//       const playerIDs: string[] = restoUser?.playerId || ["d4f36cc6-f7bb-4b0f-bc01-c04c7509a247"];
//       const title = "Booking Completed";
//       const notificationMessage = "Booking has been Completed by the creator.";
//       const imageUrl = "image/download.png";
//       if (restoUser?.email) {
//         const username = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim();
//         await sendBookingCompleteEmailMailgun(
//           restoUser.email,
//           offer?.name || "Offer",
//           username,
//          "Booking Completed"
//         );
//       }
//       for (const playerID of playerIDs) {
//         await sendNotification(playerID, title, notificationMessage, imageUrl, "user");
//       }
//       resStatusData(
//         res,
//         "success",
//         "Feedback submitted successfully.",
//         newFeedback
//       );
//     }
//   }
// };
// export const adminFeedback = async (req: Request | any, res: Response) => {
//   const adminId = req.user._id;
//   const adminType = req.user.userType;
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 10;
//   const skip = (page - 1) * limit;

//   let matchCondition: any = { feedbackType: "admin" };

//   if (adminType === "business") {
//     const bookings = await BookingModel.find({ restoId: adminId }).select("_id");
//     const bookingIds = bookings.map((b) => b._id);
//     matchCondition.bookingId = { $in: bookingIds };
//   }

//   try {
//     const totalCount = await influencerRating.countDocuments(matchCondition);

//     const feedbacks = await influencerRating.aggregate([
//       { $match: matchCondition },

//       {
//         $lookup: {
//           from: "users",
//           localField: "influencerId",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },

//       {
//         $lookup: {
//           from: "bookings",
//           localField: "bookingId",
//           foreignField: "_id",
//           as: "booking",
//         },
//       },
//       { $unwind: { path: "$booking", preserveNullAndEmptyArrays: true } },

//       {
//         $lookup: {
//           from: "offers",
//           localField: "booking.offerId",
//           foreignField: "_id",
//           as: "offer",
//         },
//       },
//       { $unwind: { path: "$offer", preserveNullAndEmptyArrays: true } },

//       {
//         $project: {
//           _id: 1,
//           status: 1,
//           bookingId: 1,
//           restroFeedback: 1,
//           appFeedback: 1,
//           createdAt: 1,
//           "user.firstName": 1,
//           "user.lastName": 1,
//           "user.name": 1,
//           "user.instagram": 1,
//           offer: 1, // <-- includes all fields from the offer document
//         },
//       },

//       { $sort: { createdAt: -1 } },
//       { $skip: skip },
//       { $limit: limit },
//     ]);

//     if (!feedbacks.length) {
//       resStatus(res, "false", "No feedback");
//       return;
//     }

//     resStatusData(res, "success", "Users feedback retrieved successfully.", {
//       feedbacks,
//       totalCount,
//       currentPage: page,
//       totalPages: Math.ceil(totalCount / limit),
//     });
//   } catch (error) {
//     console.error("Error fetching admin feedback:", error);
//     resStatus(res, "false", "An error occurred while retrieving feedback");
//   }
// };

// // export const adminFeedback = async (req: Request | any, res: Response) => {
// //   const adminId = req.user._id;
// //   const adminType = req.user.userType;
// //   const page = parseInt(req.query.page) || 1;
// //   const limit = parseInt(req.query.limit) || 10;
// //   const skip = (page - 1) * limit;
// //   let matchCondition: any = { feedbackType: "admin" };
// //   if (adminType === "business") {
// //     const bookings = await BookingModel.find({ restoId: adminId }).select("_id");
// //     const bookingIds = bookings.map((b) => b._id);
// //     matchCondition.bookingId = { $in: bookingIds };
// //   }

// //   try {
// //     // Count total feedbacks for pagination metadata
// //     const totalCount = await influencerRating.countDocuments(matchCondition);

// //     const feedbacks = await influencerRating.aggregate([
// //       { $match: matchCondition },
// //       {
// //         $lookup: {
// //           from: "users",
// //           localField: "influencerId",
// //           foreignField: "_id",
// //           as: "user",
// //         },
// //       },
// //       { $unwind: "$user" },
// //       {
// //         $project: {
// //           _id: 1,
// //           status: 1,
// //           bookingId: 1,
// //           restroFeedback: 1,
// //           appFeedback: 1,
// //           createdAt: 1,
// //           "user.name": 1,
// //           'user.firstName': 1,
// //           "user.lastName": 1,
// //           "user.instagram": 1,
// //         },
// //       },
// //       { $sort: { createdAt: -1 } },
// //       { $skip: skip },
// //       { $limit: limit },
// //     ]);

// //     if (!feedbacks.length) {
// //       resStatus(res, "false", "No feedback");
// //       return;
// //     }

// //     resStatusData(res, "success", "Users feedback retrieved successfully.", {
// //       feedbacks,
// //       totalCount,
// //       currentPage: page,
// //       totalPages: Math.ceil(totalCount / limit),
// //     });
// //   } catch (error) {
// //     console.error("Error fetching admin feedback:", error);
// //     resStatus(res, "false", "An error occurred while retrieving feedback");
// //   }
// // };
// export const deleteOfferImage = async (req: Request, res: Response) => {
//   try {
//     const { offerId, imageUrl } = req.body;
//     if (!offerId || !imageUrl) {
//       return res
//         .status(400)
//         .json({
//           success: false,
//           message: "offerId and imageUrl are required.",
//         });
//     }
//     const offer = await OfferModel.findById(offerId);
//     if (!offer) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Offer not found." });
//     }
//     if (!offer.media.includes(imageUrl)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Image not found in offer media." });
//     }
//     offer.media = offer.media.filter((url: string) => url !== imageUrl);
//     await offer.save();
//     const imageKey = imageUrl.split(`${process.env.AWS_S3_BUCKET_NAME}/`)[1];
//     return res
//       .status(200)
//       .json({ success: true, message: "Image deleted successfully." });
//   } catch (error) {
//     console.error("Error deleting image:", error);
//     return res
//       .status(500)
//       .json({ success: false, message: "Internal server error." });
//   }
// };

// /**
//  * PHASE 5: Universal Search
//  * Search offers by multiple criteria
//  */
// export const universalSearch = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { 
//       query, 
//       city, 
//       collaboration_type, 
//       restro_type, 
//       offer_type,
//       min_amount,
//       max_amount,
//       page = 1,
//       limit = 20
//     } = req.query;

//     const searchFilter: any = {
//       status: "live",
//       isdeleted: false,
//     };

//     // Text search across multiple fields
//     if (query) {
//       searchFilter.$or = [
//         { name: { $regex: query, $options: "i" } },
//         { details: { $regex: query, $options: "i" } },
//         { offering: { $regex: query, $options: "i" } },
//         { tags: { $regex: query, $options: "i" } },
//         { hashtags: { $regex: query, $options: "i" } },
//         { content_guidelines: { $regex: query, $options: "i" } },
//         { creator_requirement: { $regex: query, $options: "i" } },
//       ];
//     }

//     // Location filter
//     if (city) {
//       searchFilter["address.address"] = { $regex: city, $options: "i" };
//     }

//     // Collaboration type filter (milestone | paid)
//     if (collaboration_type && ["milestone", "paid"].includes(collaboration_type)) {
//       searchFilter.collaboration_type = collaboration_type;
//     }

//     // Restaurant type filter (luxury | ordinary)
//     if (restro_type && ["luxury", "ordinary"].includes(restro_type)) {
//       searchFilter.restro_type = restro_type;
//     }

//     // Offer type filter (visite | delivery)
//     if (offer_type && ["visite", "delivery"].includes(offer_type)) {
//       searchFilter.offer_type = offer_type;
//     }

//     // Amount range filter (for paid collaborations)
//     if (min_amount || max_amount) {
//       searchFilter.fixed_amount = {};
//       if (min_amount) searchFilter.fixed_amount.$gte = Number(min_amount);
//       if (max_amount) searchFilter.fixed_amount.$lte = Number(max_amount);
//     }

//     const offers = await OfferModel.find(searchFilter)
//       .populate("business_id", "firstName lastName profileImage city address email number")
//       .populate("timeId")
//       .sort({ createdAt: -1 })
//       .limit(Number(limit))
//       .skip((Number(page) - 1) * Number(limit));

//     const total = await OfferModel.countDocuments(searchFilter);

//     resStatusData(res, "success", "Search results", {
//       offers,
//       count: offers.length,
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         total,
//         pages: Math.ceil(total / Number(limit)),
//       },
//     });
//   } catch (error: any) {
//     console.error("Universal search error:", error);
//     resStatus(res, "false", error.message || "Search failed");
//   }
// };

// /**
//  * PHASE 5: Get Paid Collaborations
//  * Get all paid collaboration offers
//  */
// export const getPaidCollaborations = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { 
//       city, 
//       min_amount, 
//       max_amount,
//       page = 1,
//       limit = 20
//     } = req.query;

//     const filter: any = {
//       collaboration_type: "paid",
//       status: "live",
//       isdeleted: false,
//     };

//     if (city) {
//       filter["address.address"] = { $regex: city, $options: "i" };
//     }

//     if (min_amount || max_amount) {
//       filter.fixed_amount = {};
//       if (min_amount) filter.fixed_amount.$gte = Number(min_amount);
//       if (max_amount) filter.fixed_amount.$lte = Number(max_amount);
//     }

//     const offers = await OfferModel.find(filter)
//       .populate("business_id", "firstName lastName profileImage city address")
//       .populate("timeId")
//       .sort({ fixed_amount: -1 })
//       .limit(Number(limit))
//       .skip((Number(page) - 1) * Number(limit));

//     const total = await OfferModel.countDocuments(filter);

//     resStatusData(res, "success", "Paid collaborations fetched", {
//       offers,
//       count: offers.length,
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         total,
//         pages: Math.ceil(total / Number(limit)),
//       },
//     });
//   } catch (error: any) {
//     console.error("Get paid collaborations error:", error);
//     resStatus(res, "false", error.message || "Failed to fetch paid collaborations");
//   }
// };


import { Request, Response } from "express";
import { resStatus, resStatusData } from "../Responses/Response";
import OfferModel from "../Models/offerModal";
import mongoose from "mongoose";
import UserModel from "../Models/UserModel";
import influencerRating from "../Models/influencerRating";
import BookingModel from "../Models/Booking";
import { sendBookingCancellationEmailMailgun, sendBookingCompleteEmailMailgun } from "../utils/errorCatch";
import { sendNotification } from "./NotificationController";
import Wallet from "../Models/Wallet";
import WalletTransaction from "../Models/WalletTransaction";
import { invoiceService } from "../Services/InvoiceService";
import { releaseLockedAmountForOffer } from "../Services/WalletReleaseService";

const MINIMUM_OFFER_AMOUNT = 20000;
const PLATFORM_COMMISSION_RATE = 0.20; // 20% platform commission on paid collaborations
export const createOffer = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const adminId = req.user._id;
  const {
    name,
    details,
    min_reach,
    max_booking,
    offering,
    offer_type,
    offDays,
    restro_type,
    valid,
    business_id,
    instagram_reel,
    timeId,
    tags,
    address,
    min_follower,
    hashtags,
    content_delivery,
    content_guidelines,
    ending_type,
    creator_requirement,
    engagement_rate,
    collaboration_type = "milestone",
    fixed_amount,
  } = req.body;
  const files = req.files;
  const mediaFiles = files ? files.map((file: any) => file.location) : [];
  const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
  const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

  if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
    resStatus(res, "false", "At least one address/location is required.");
    return;
  }

  const locations = parsedLocations.map((loc: any) => ({
    type: loc.type || "Point",
    coordinates: loc.coordinates,
    address: loc.address || "",
  }));

  const rawBusinessId = Array.isArray(business_id) ? business_id[0] : business_id;
  const trimmedBusinessId = typeof rawBusinessId === "string" ? rawBusinessId.trim() : "";
  if (!name || !offer_type || !trimmedBusinessId) {
    resStatus(res, "false", "Name, offer_type, and business_id are required.");
    return;
  }
  if (!mongoose.Types.ObjectId.isValid(trimmedBusinessId)) {
    resStatus(res, "false", "Invalid business_id.");
    return;
  }
  if (!["visite", "delivery"].includes(offer_type)) {
    resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
    return;
  }
  if (collaboration_type && !["milestone", "paid", "hosting"].includes(collaboration_type)) {
    resStatus(res, "false", "collaboration_type must be 'milestone', 'paid', or 'hosting'.");
    return;
  }
  if (collaboration_type === "paid" && (!fixed_amount || parseFloat(fixed_amount) <= 0)) {
    resStatus(res, "false", "Fixed amount is required and must be greater than 0 for paid collaborations.");
    return;
  }

  const originalFixedAmount = collaboration_type === "paid" ? parseFloat(fixed_amount) : 0;
  const netFixedAmount = collaboration_type === "paid"
    ? Math.round(originalFixedAmount * (1 - PLATFORM_COMMISSION_RATE))
    : 0;

  const baseOfferPayload: Record<string, any> = {
    adminId,
    name,
    business_id: new mongoose.Types.ObjectId(trimmedBusinessId),
    instagram_reel,
    timeId,
    tags,
    address: locations,
    min_follower,
    ...(restro_type ? { restro_type } : {}),
    hashtags,
    content_delivery,
    content_guidelines,
    media: mediaFiles,
    details: details || "",
    offering: offering || "",
    creator_requirement: creator_requirement || "",
    offer_type,
    offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
    max_booking,
    min_reach,
    engagement_rate: engagement_rate ? Number(engagement_rate) : 0,
    ending_type,
    collaboration_type: collaboration_type || "milestone",
    fixed_amount: netFixedAmount,
    original_fixed_amount: originalFixedAmount,
    locked_amount: 0,
  };

  if (ending_type === "days") {
    const startDate = new Date(parsedvalid?.start);
    const endDate = new Date(parsedvalid?.end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      resStatus(
        res,
        "false",
        "Invalid date format for 'valid'.start or 'valid'.end. Use YYYY-MM-DD."
      );
      return;
    }
    if (startDate > endDate) {
      resStatus(res, "false", "Start date cannot be after end date.");
      return;
    }
    baseOfferPayload.valid = {
      start: startDate,
      end: endDate,
    };
  }

  const offer = await OfferModel.create(baseOfferPayload);
  resStatusData(res, "success", "Offer created successfully", offer);
};
export const createOfferByBusiness = async (
  req: Request | any,
  res: Response
): Promise<void> => {

  const {
    name,
    details,
    min_reach,
    max_booking,
    offering,
    offer_type,
    offDays,
    restro_type,
    creator_requirement,
    valid,
    business_id: req_business_id,
    instagram_reel,
    timeId,
    tags,
    address,
    min_follower,
    hashtags,
    content_delivery,
    content_guidelines,
    ending_type,
    collaboration_type = "milestone",
    fixed_amount,
    engagement_rate,
  } = req.body;

  const rawBusinessId = Array.isArray(req_business_id) ? req_business_id[0] : req_business_id;
  const trimmedReqBusinessId = typeof rawBusinessId === "string" ? rawBusinessId.trim() : "";
  const hasValidReqBusinessId =
    trimmedReqBusinessId !== "" && mongoose.Types.ObjectId.isValid(trimmedReqBusinessId);

  if (req.user.userType === "admin" && !hasValidReqBusinessId) {
    resStatus(res, "false", "Valid business_id is required.");
    return;
  }

  const targetBusinessId = hasValidReqBusinessId ? trimmedReqBusinessId : req.user._id;

  const business_id = new mongoose.Types.ObjectId(targetBusinessId);
  const adminId = req.user.userType === "admin" ? req.user._id : undefined;

  // Get wallet info from middleware (balance already checked)
  const walletInfo = req.walletInfo;
  let wallet = walletInfo?.wallet;

  console.log("💰 Wallet Info from Middleware:", {
    hasWalletInfo: !!walletInfo,
    hasWallet: !!wallet,
    walletId: wallet?._id
  });

  const walletUserId = req.user.userType === "admin" ? targetBusinessId : req.user._id;
  wallet = await Wallet.findOne({ user_id: walletUserId });
  console.log("Latest Wallet data,", wallet)

  // Create wallet if doesn't exist
  if (!wallet) {
    console.log("🆕 Creating new wallet for user");
    wallet = await Wallet.create({
      user_id: walletUserId,
      total_balance: 0,
      locked_balance: 0,
      available_balance: 0,
    });
  }

  console.log("💰 Wallet Balance:", {
    total: wallet.total_balance,
    locked: wallet.locked_balance,
    available: wallet.available_balance
  });

  const files = req.files;
  const mediaFiles = files ? files.map((file: any) => file.location) : [];
  const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
  // const parsedLocation =
  //   typeof address === "string" ? JSON.parse(address) : address;
  const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

  console.log("📍 Parsed Locations:", parsedLocations);

  if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
    console.log("❌ Address validation failed - not an array or empty");
    resStatus(res, "false", "At least one address/location is required.");
    return;
  }

  const locations = parsedLocations.map((loc: any) => ({
    type: loc.type || "Point",
    coordinates: loc.coordinates,
    address: loc.address || "",
  }));

  console.log("📍 Formatted Locations:", locations);

  if (!name || !offer_type) {
    console.log("❌ Missing required fields:", { name: !!name, offer_type: !!offer_type });
    resStatus(res, "false", "Name, offer_type, and business_id are required.");
    return;
  }
  if (!["visite", "delivery"].includes(offer_type)) {
    console.log("❌ Invalid offer_type:", offer_type);
    resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
    return;
  }

  console.log("✅ Basic validation passed");

  // Validate collaboration type
  if (collaboration_type && !["milestone", "paid", "hosting"].includes(collaboration_type)) {
    console.log("❌ Invalid collaboration_type:", collaboration_type);
    resStatus(res, "false", "collaboration_type must be 'milestone', 'paid', or 'hosting'.");
    return;
  }

  // Validate paid collaboration
  if (collaboration_type === "paid") {
    if (!fixed_amount || parseFloat(fixed_amount) <= 0) {
      console.log("❌ Invalid fixed_amount for paid collaboration:", fixed_amount);
      resStatus(res, "false", "Fixed amount is required and must be greater than 0 for paid collaborations.");
      return;
    }
  }

  console.log("✅ Collaboration validation passed");

  // Commission: business enters full amount, creator gets 85%, platform keeps 15%
  const originalFixedAmount = collaboration_type === "paid" ? parseFloat(fixed_amount) : 0;
  const netFixedAmount = collaboration_type === "paid"
    ? Math.round(originalFixedAmount * (1 - PLATFORM_COMMISSION_RATE))
    : 0;

  // Calculate total lock amount
  let totalLockAmount = MINIMUM_OFFER_AMOUNT; // ₹20,000 security deposit only

  if (collaboration_type === "hosting") {
    totalLockAmount = 0; // Hosting offers are free and do not require wallet balance
  }

  console.log("💰 Total Lock Amount:", totalLockAmount);

  // Check wallet balance for total amount needed
  // Skip check for admin users and hosting collaborations
  if (req.user.userType !== "admin" && collaboration_type !== "hosting" && wallet.available_balance < totalLockAmount) {
    console.log("❌ Insufficient wallet balance:", {
      required: totalLockAmount,
      available: wallet.available_balance,
      shortfall: totalLockAmount - wallet.available_balance
    });
    resStatusData(res, "error",
      `Insufficient wallet balance. Required: ₹${totalLockAmount.toLocaleString("en-IN")}`,
      {
        code: "INSUFFICIENT_BALANCE",
        breakdown: {
          security_deposit: MINIMUM_OFFER_AMOUNT,
          creator_payment: 0,
          total_required: totalLockAmount,
        },
        available_balance: wallet.available_balance,
        shortfall: totalLockAmount - wallet.available_balance,
      }
    );
    return;
  }

  const startDate = new Date(parsedvalid.start);
  const endDate = new Date(parsedvalid.end);
  if (ending_type === "days") {
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      resStatus(
        res,
        "false",
        "Invalid date format for 'valid'.start or 'valid'.end. Use YYYY-MM-DD."
      );
      return;
    }
    if (startDate > endDate) {
      resStatus(res, "false", "Start date cannot be after end date.");
      return;
    }

    // Lock wallet balance BEFORE creating offer (skip for admin and hosting)
    try {
      // Only lock funds for non-admin users and non-hosting collaborations
      if (req.user.userType !== "admin" && collaboration_type !== "hosting") {
        const updatedWallet = await wallet.lockAmount(totalLockAmount);



        // Double-check: Refetch wallet from DB to confirm save
        const walletCheck = await Wallet.findById(wallet._id);
        console.log("🔍 Wallet reloaded from DB:", {
          total: walletCheck?.total_balance,
          available: walletCheck?.available_balance,
          locked: walletCheck?.locked_balance
        });
      } else {
        console.log("⏭️ Skipping wallet lock for admin user");
      }

      // Calculate withdrawal eligibility date (30 days from now)
      const withdrawalDate = new Date();
      withdrawalDate.setDate(withdrawalDate.getDate() + 30);

      const offer = await OfferModel.create({
        adminId,
        name,
        business_id,
        instagram_reel,
        timeId,
        tags,
        // address:{
        //   type: parsedLocation.type,
        //   coordinates: parsedLocation.coordinates,
        //   address: parsedLocation.address,
        // },
        address: locations,
        min_follower,
        ...(restro_type ? { restro_type } : {}),
        hashtags,
        content_delivery,
        content_guidelines,
        media: mediaFiles,
        details: details || "",
        offering: offering || "",
        creator_requirement: creator_requirement || "",
        offer_type,
        offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
        max_booking,
        min_reach,
        engagement_rate: engagement_rate ? Number(engagement_rate) : 0,
        valid: {
          start: startDate,
          end: endDate,
        },
        ending_type,
        collaboration_type: collaboration_type || "milestone",
        fixed_amount: netFixedAmount,               // post-commission (₹850 on ₹1000) — shown to all
        original_fixed_amount: originalFixedAmount,  // business's original entry (₹1000) — admin ref
        locked_amount: totalLockAmount,
        withdrawal_eligibility_date: withdrawalDate,
        is_eligible_for_withdrawal: false,
        withdrawal_requested: false,
      });

      // Create wallet transaction record (only for non-admin and non-hosting)
      if (req.user.userType !== "admin" && collaboration_type !== "hosting") {
        const transaction = await WalletTransaction.create({
          wallet_id: wallet._id,
          user_id: business_id,
          type: "lock",
          amount: totalLockAmount,
          status: "completed",
          description: collaboration_type === "paid"
            ? `Security deposit of ₹${MINIMUM_OFFER_AMOUNT.toLocaleString("en-IN")} locked for paid collaboration: ${name}`
            : `Security deposit of ₹${MINIMUM_OFFER_AMOUNT.toLocaleString("en-IN")} locked for milestone collaboration: ${name}`,
          reference_type: "offer",
          reference_id: offer._id,
          balance_before: wallet.available_balance + totalLockAmount,
          balance_after: wallet.available_balance,
        });

        // Get user details and send invoice
        const user = await UserModel.findById(business_id);
        if (user && user.email) {
          invoiceService.sendWalletDeductionInvoice({
            transactionId: transaction._id.toString(),
            userName: `${user.firstName} ${user.lastName || ""}`.trim(),
            userEmail: user.email,
            amount: totalLockAmount,
            purpose: "Offer Security Deposit",
            description: `₹${totalLockAmount.toLocaleString("en-IN")} has been deducted from your wallet for offer: ${name}.`,
            offerId: (offer._id as any).toString(),
            offerName: name,
            remainingBalance: wallet.available_balance,
            company: "LYNKUP",
          }).catch(err => console.error("Failed to send invoice:", err));
        }
      }



      resStatusData(res, "success", "Offer created successfully by business", {
        offer,
        wallet_balance: {
          total_balance: wallet.total_balance,
          available_balance: wallet.available_balance,
          locked_balance: wallet.locked_balance,
        },
      });
    } catch (error: any) {
      console.error("❌ Error creating offer (days mode):", error);
      console.error("❌ Error Stack:", error.stack);
      resStatusData(res, "error", error.message, null);
      return;
    }
  } else {
    // Lock wallet balance BEFORE creating offer (ending_type = "booking") - skip for admin and hosting
    try {
      // Only lock funds for non-admin users and non-hosting collaborations
      if (req.user.userType !== "admin" && collaboration_type !== "hosting") {
        const updatedWallet = await wallet.lockAmount(totalLockAmount);
        // Double-check: Refetch wallet from DB to confirm save
        const walletCheck = await Wallet.findById(wallet._id);
      } else {
        console.log("⏭️ Skipping wallet lock for admin user (booking mode)");
      }

      // Calculate withdrawal eligibility date (30 days from now)
      const withdrawalDate = new Date();
      withdrawalDate.setDate(withdrawalDate.getDate() + 30);

      const offer = await OfferModel.create({
        adminId,
        name,
        business_id,
        instagram_reel,
        timeId,
        tags,
        ...(restro_type ? { restro_type } : {}),
        address: locations,
        hashtags,
        content_delivery,
        content_guidelines,
        media: mediaFiles,
        details: details || "",
        offering: offering || "",
        creator_requirement: creator_requirement || "",
        offer_type,
        offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
        max_booking,
        min_follower,
        min_reach,
        engagement_rate: engagement_rate ? Number(engagement_rate) : 0,
        ending_type,
        collaboration_type: collaboration_type || "milestone",
        fixed_amount: netFixedAmount,               // post-commission (₹850 on ₹1000) — shown to all
        original_fixed_amount: originalFixedAmount,  // business's original entry (₹1000) — admin ref
        locked_amount: totalLockAmount,
        withdrawal_eligibility_date: withdrawalDate,
        is_eligible_for_withdrawal: false,
        withdrawal_requested: false,
      });

      // Create wallet transaction record (only for non-admin and non-hosting)
      if (req.user.userType !== "admin" && collaboration_type !== "hosting") {
        const transactionDescription = collaboration_type === "paid"
          ? `Security deposit of ₹${MINIMUM_OFFER_AMOUNT.toLocaleString("en-IN")} locked for paid collaboration: ${name}`
          : `Security deposit of ₹${MINIMUM_OFFER_AMOUNT.toLocaleString("en-IN")} locked for milestone collaboration: ${name}`;

        const transaction = await WalletTransaction.create({
          wallet_id: wallet._id,
          user_id: business_id,
          type: "lock",
          amount: totalLockAmount,
          status: "completed",
          description: transactionDescription,
          reference_type: "offer",
          reference_id: offer._id,
          balance_before: wallet.available_balance + totalLockAmount,
          balance_after: wallet.available_balance,
        });

        // Send invoice email
        const user = await UserModel.findById(business_id);
        if (user && user.email) {
          invoiceService.sendWalletDeductionInvoice({
            transactionId: transaction._id.toString(),
            userName: `${user.firstName} ${user.lastName || ""}`.trim(),
            userEmail: user.email,
            amount: totalLockAmount,
            purpose: "Offer Security Deposit",
            description: `₹${totalLockAmount.toLocaleString("en-IN")} has been deducted from your wallet for offer: ${name}.`,
            offerId: (offer._id as any).toString(),
            offerName: name,
            remainingBalance: wallet.available_balance,
            company: "LYNKUP",
          }).catch(err => console.error("Failed to send invoice:", err));
        }
      }



      resStatusData(res, "success", "Offer created successfully by business", {
        offer,
        wallet_balance: {
          total_balance: wallet.total_balance,
          available_balance: wallet.available_balance,
          locked_balance: wallet.locked_balance,
        },
      });
    } catch (error: any) {
      console.error("❌ Error creating offer (booking mode):", error);
      console.error("❌ Error Stack:", error.stack);
      resStatusData(res, "error", error.message, null);
      return;
    }
  }
};
export const showOfferAdmin = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const { page = 1, limit = 10, search } = req.query;
  const userId = req.user._id;
  const userType = req.user.userType;
  try {
    const pageNumber = parseInt(page as string, 10);
    const limitNumber = parseInt(limit as string, 10);
    const isAdmin = userType === "admin";
    const matchCondition: any = isAdmin
      ? { isdeleted: false }
      : {
        "userDetails.userType": "business",
        isdeleted: false,
        ...(userType === "business" && { business_id: new mongoose.Types.ObjectId(userId) }),
      };


    if (search) {
      matchCondition.$or = [
        { name: { $regex: new RegExp(search as string, "i") } },
        { offer_type: { $regex: new RegExp(search as string, "i") } },
      ];
    }

    const offers = await OfferModel.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "business_id",
          foreignField: "_id",
          as: "userDetails",
        },
      },
      {
        $unwind: {
          path: "$userDetails",
          preserveNullAndEmptyArrays: isAdmin,
        },
      },
      {
        $match: matchCondition,
      },
      {
        $lookup: {
          from: "foodtimings",
          localField: "timeId",
          foreignField: "_id",
          as: "foodTimings",
        },
      },
      {
        $lookup: {
          from: "bookings",
          localField: "_id",
          foreignField: "offerId",
          as: "bookings",
        },
      },
      {
        $addFields: {
          noOfBookings: { $size: "$bookings" },
          // Business/admin always see the original amount they entered (before 15% commission)
          fixed_amount: {
            $cond: {
              if: { $eq: ["$collaboration_type", "paid"] },
              then: "$original_fixed_amount",
              else: "$fixed_amount",
            },
          },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      { $skip: (pageNumber - 1) * limitNumber },
      { $limit: limitNumber },
      {
        $project: {
          _id: 1,
          name: 1,
          business_id: 1,
          offer_type: 1,
          timeId: 1,
          media: 1,
          creator_requirement: 1,
          instagram_reel: 1,
          offDays: 1,
          hashtags: 1,
          tags: 1,
          content_delivery: 1,
          content_guidelines: 1,
          address: 1,
          createdAt: 1,
          updatedAt: 1,
          offering: 1,
          noOfBookings: 1,
          details: 1,
          isdeleted: 1,
          max_booking: 1,
          ending_type: 1,
          status: 1,
          min_reach: 1,
          min_follower: 1,
          engagement_rate: 1,
          valid: 1,
          restro_type: 1,
          collaboration_type: 1,
          fixed_amount: 1,
          original_fixed_amount: 1,
          locked_amount: 1,
          foodTimings: 1,
          userDetails: {
            _id: 1,
            location: 1,
            name: 1,
            userType: 1,
            email: 1,
            firstName: 1,
            lastName: 1,
            profileImage: 1,
          },
        },
      },
    ]);

    const totalOffers = await OfferModel.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "business_id",
          foreignField: "_id",
          as: "userDetails",
        },
      },
      {
        $unwind: {
          path: "$userDetails",
          preserveNullAndEmptyArrays: isAdmin,
        },
      },
      {
        $match: matchCondition,
      },
      { $count: "totalOffers" },
    ]);

    const response = {
      totalOffers: totalOffers.length > 0 ? totalOffers[0].totalOffers : 0,
      currentPage: pageNumber,
      totalPages: Math.ceil(
        (totalOffers.length > 0 ? totalOffers[0].totalOffers : 0) / limitNumber
      ),
      offers,
    };

    console.log("response sent", response);

    resStatusData(res, "success", "Offers retrieved successfully", response);
  } catch (error) {
    console.error("Error fetching offers for admin/business:", error);
    resStatus(res, "false", "Failed to fetch offers");
  }
};
// export const showOfferUser = async (
//   req: Request | any,
//   res: Response
// ): Promise<void> => {
//   const userId = req.user._id;
//   // const { page = 1, limit = 10, search,startDate, endDate} = req.query;
//   const { page = 1, limit = 10, search, selectedDate } = req.query;
//   const { latitude, longitude } = req.body;
// console.log("============",latitude,longitude)
//   if (!latitude || !longitude) {
//     resStatus(
//       res,
//       "false",
//       "Coordinates (latitude and longitude) are required"
//     );
//     return
//   }
//   try {
//     function normalizeAddress(rawAddress: any): object {
//       if (Array.isArray(rawAddress)) {
//         return rawAddress[0] || {};
//       } else if (typeof rawAddress === "string") {
//         try {
//           const parsed = JSON.parse(rawAddress);
//           return typeof parsed === "object" && parsed !== null ? parsed : { full: rawAddress };
//         } catch {
//           return { full: rawAddress };
//         }
//       } else if (typeof rawAddress === "object" && rawAddress !== null) {
//         return rawAddress;
//       }
//       return {};
//     }

//     const pageNumber = parseInt(page as string, 10);
//     const limitNumber = parseInt(limit as string, 10);

//     const currentUser = await UserModel.findById(userId).select("businessDiscovery insights");
//     const userFollowers = currentUser?.businessDiscovery?.followers_count || 0;
//     const userReach = currentUser?.insights?.reach || 0;
//     // Find nearby businesses
//     const nearbyBusinesses = await UserModel.find({
//       userType: "business",
//       "location.coordinates": {
//         $near: {
//           $geometry: { type: "Point", coordinates: [longitude, latitude] },
//           $maxDistance: 100000,
//         },
//       },
//     }).select("_id");

//     const businessIds = nearbyBusinesses.map((business) => business._id);
//     const bookedOffers = await BookingModel.find({ userId }).select("offerId");
//     const bookedOfferIds = bookedOffers.map((booking) => booking.offerId);
//     let dateFilter: any = {};
// if (selectedDate) {
//   const selected = new Date(new Date(selectedDate as string).toDateString());
//   dateFilter = {
//     "valid.start": { $lte: selected },
//     "valid.end": { $gte: selected },
//   };
// }

//     const offers = await OfferModel.aggregate([
//       {
//         $match: {
//           business_id: { $in: businessIds },
//           _id: { $nin: bookedOfferIds },
//           isdeleted: false,
//           status: "live",
//           ...dateFilter,
//           ...(search
//             ? {
//                 $or: [
//                   { name: { $regex: new RegExp(search as string, "i") } },
//                   { offer_type: { $regex: new RegExp(search as string, "i") } },
//                 ],
//               }
//             : {}),
//         },
//       },


//       {
//         $lookup: {
//           from: "bookings",
//           localField: "_id",
//           foreignField: "offerId",
//           as: "bookings",
//         },
//       },
//       {
//         $addFields: {
//           acceptedBookings: {
//             $size: {
//               $filter: {
//                 input: { $ifNull: ["$bookings", []] }, // 👈 this avoids null input
//                 as: "booking",
//                 cond: { $eq: ["$$booking.status", "accepted"] },
//               },
//             },
//           },
//         },
//       },

//       // {
//       //   $match: {
//       //     $expr: { $lt: ["$acceptedBookings", "$max_booking"] },
//       //   },
//       // },
//       {
//         $match: {
//           $expr: {
//             $or: [
//               {
//                 $and: [
//                   { $ne: ["$max_booking", null] },
//                   { $lt: ["$acceptedBookings", "$max_booking"] }
//                 ]
//               },
//               {
//                 $or: [
//                   { $eq: ["$max_booking", null] },
//                   { $not: ["$max_booking"] }
//                 ]
//               }
//             ]
//           }
//         }
//       }

//       ,

//       {
//         $lookup: {
//           from: "foodtimings",
//           localField: "timeId",
//           foreignField: "_id",
//           as: "foodTimings",
//         },
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "business_id",
//           foreignField: "_id",
//           as: "userDetails",
//         },
//       },
//       { $unwind: "$userDetails" },
//       { $sort: { createdAt: -1 } },
//     ]);
//     // if (selectedDate) {
//     //   const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });

//     //   const filteredOffers = offers.filter((offer: any) => {
//     //     const minFollower = offer.min_follower || 0;
//     //     const minReach = offer.min_reach || 0;

//     //     const isOffDay = offer.offDays?.includes(selectedDay);

//     //     return (
//     //       userFollowers >= minFollower &&
//     //       userReach >= minReach &&
//     //       !isOffDay
//     //     );
//     //   });

//     //   // Pagination after filtering
//     //   const paginatedOffers = filteredOffers.slice(
//     //     (pageNumber - 1) * limitNumber,
//     //     pageNumber * limitNumber
//     //   );

//     //   const response = {
//     //     totalOffers: filteredOffers.length,
//     //     currentPage: pageNumber,
//     //     totalPages: Math.ceil(filteredOffers.length / limitNumber),
//     //     offers: paginatedOffers,
//     //   };

//     //   resStatusData(res, "success", "Offers retrieved successfully", response);
//     //   return; // ✅ Now safe to return after sending response
//     // }
//     if (selectedDate) {
//       const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });

//       // Filter offers based on follower/reach/offDay
//       const filteredOffers = offers.filter((offer: any) => {
//         const minFollower = offer.min_follower || 0;
//         const minReach = offer.min_reach || 0;

//         const isOffDay = offer.offDays?.includes(selectedDay);

//         return (
//           userFollowers >= minFollower &&
//           userReach >= minReach &&
//           !isOffDay
//         );
//       });

//       const normalizedOffers = filteredOffers.map((offer: any) => {
//         // Normalize userDetails.address
//         const rawUserAddress = offer?.userDetails?.address;
//         if (Array.isArray(rawUserAddress)) {
//           offer.userDetails.address = rawUserAddress[0] || {};
//         } else if (typeof rawUserAddress === "string") {
//           try {
//             const parsed = JSON.parse(rawUserAddress);
//             offer.userDetails.address = (typeof parsed === "object" && parsed !== null) ? parsed : { full: rawUserAddress };
//           } catch {
//             offer.userDetails.address = { full: rawUserAddress };
//           }
//         } else if (typeof rawUserAddress === "object" && rawUserAddress !== null) {
//           offer.userDetails.address = rawUserAddress;
//         } else {
//           offer.userDetails.address = {};
//         }

//         // ✅ Normalize offer-level address
//         const rawOfferAddress = offer?.address;
//         if (Array.isArray(rawOfferAddress)) {
//           offer.address = rawOfferAddress[0] || {};
//         } else if (typeof rawOfferAddress === "string") {
//           try {
//             const parsed = JSON.parse(rawOfferAddress);
//             offer.address = (typeof parsed === "object" && parsed !== null) ? parsed : { full: rawOfferAddress };
//           } catch {
//             offer.address = { full: rawOfferAddress };
//           }
//         } else if (typeof rawOfferAddress === "object" && rawOfferAddress !== null) {
//           offer.address = rawOfferAddress;
//         } else {
//           offer.address = {};
//         }

//         return offer;
//       });

//     }


//     // const filteredOffers = offers.filter((offer: any) => {
//     //   const minFollower = offer.min_follower || 0;
//     //   const minReach = offer.min_reach || 0;
//     //   return userFollowers >= minFollower && userReach >= minReach;
//     // });

//     // // Pagination after filtering
//     // const paginatedOffers = filteredOffers.slice(
//     //   (pageNumber - 1) * limitNumber,
//     //   pageNumber * limitNumber
//     // );

//     // const response = {
//     //   totalOffers: filteredOffers.length,
//     //   currentPage: pageNumber,
//     //   totalPages: Math.ceil(filteredOffers.length / limitNumber),
//     //   offers: paginatedOffers,
//     // };

//     // resStatusData(res, "success", "Offers retrieved successfully", response);
//     const filteredOffers = offers.filter((offer: any) => {
//       const minFollower = offer.min_follower || 0;
//       const minReach = offer.min_reach || 0;
//       return userFollowers >= minFollower && userReach >= minReach;
//     });

//     // ✅ Normalize `offer.address` and `userDetails.address`
//     const normalizedOffers = filteredOffers.map((offer: any) => {
//       // Normalize userDetails.address
//       const rawUserAddress = offer?.userDetails?.address;
//       if (Array.isArray(rawUserAddress)) {
//         offer.userDetails.address = rawUserAddress[0] || {};
//       } else if (typeof rawUserAddress === "string") {
//         try {
//           const parsed = JSON.parse(rawUserAddress);
//           offer.userDetails.address =
//             typeof parsed === "object" && parsed !== null ? parsed : { full: rawUserAddress };
//         } catch {
//           offer.userDetails.address = { full: rawUserAddress };
//         }
//       } else if (typeof rawUserAddress === "object" && rawUserAddress !== null) {
//         offer.userDetails.address = rawUserAddress;
//       } else {
//         offer.userDetails.address = {};
//       }

//       // Normalize offer.address
//       const rawOfferAddress = offer?.address;
//       if (Array.isArray(rawOfferAddress)) {
//         offer.address = rawOfferAddress[0] || {};
//       } else if (typeof rawOfferAddress === "string") {
//         try {
//           const parsed = JSON.parse(rawOfferAddress);
//           offer.address =
//             typeof parsed === "object" && parsed !== null ? parsed : { full: rawOfferAddress };
//         } catch {
//           offer.address = { full: rawOfferAddress };
//         }
//       } else if (typeof rawOfferAddress === "object" && rawOfferAddress !== null) {
//         offer.address = rawOfferAddress;
//       } else {
//         offer.address = {};
//       }

//       return offer;
//     });

//     // Pagination
//     const paginatedOffers = normalizedOffers.slice(
//       (pageNumber - 1) * limitNumber,
//       pageNumber * limitNumber
//     );

//     // Response
//     const response = {
//       totalOffers: normalizedOffers.length,
//       currentPage: pageNumber,
//       totalPages: Math.ceil(normalizedOffers.length / limitNumber),
//       offers: paginatedOffers,
//     };

//     resStatusData(res, "success", "Offers retrieved successfully", response);


//   } catch (error) {
//     console.error("Error fetching offers:", error);
//     resStatus(res, "false", "Failed to fetch offers");
//   }
// };
function formatIndianNumber(x: any) {
  return Number(x).toLocaleString('en-US');
}

/**
 * Show Offers to Creators (User)
 * 
 * Shows all offers across India to creators with optional location-based filtering.
 * Creators from any city/state can view all offers and filter by location.
 * 
 * Route: POST /user/showOfferUser
 * Auth: userMiddleware (JWT token required)
 * 
 * Request Body:
 * - latitude: number (optional) - For proximity-based sorting
 * - longitude: number (optional) - For proximity-based sorting
 * 
 * Query Parameters:
 * - page: number (default: 1) - Pagination page number
 * - limit: number (default: 10) - Results per page
 * - search: string (optional) - Search by offer name or type
 * - selectedDate: string (optional) - Filter by specific date (YYYY-MM-DD)
 * - city: string (optional) - Filter by business city (case-insensitive)
 * - state: string (optional) - Filter by business state (case-insensitive)
 * 
 * Response:
 * - All live offers from filtered businesses
 * - Each offer includes lock status based on creator's followers/reach
 * - lock_reason explains why offer is locked (if applicable)
 * 
 * Lock Logic:
 * - Locked if creator doesn't meet min_follower requirement
 * - Locked if creator doesn't meet min_reach requirement
 * - Locked if selectedDate falls on offer's offDay
 * 
 * Examples:
 * - Mumbai creator viewing Delhi offers: ✅ Allowed
 * - Filter by city: ?city=Mumbai
 * - Filter by state: ?state=Maharashtra
 * - Filter by both: ?city=Mumbai&state=Maharashtra
 * - Search + location: ?search=brunch&city=Delhi
 */
export const showOfferUser = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const userId = req.user._id;
  const { page = 1, limit = 10, search, selectedDate, city, state } = req.query;
  const { latitude, longitude } = req.body;

  try {
    const pageNumber = parseInt(page as string, 10);
    const limitNumber = parseInt(limit as string, 10);

    const currentUser = await UserModel.findById(userId).select("businessDiscovery insights");
    const userFollowers = currentUser?.businessDiscovery?.followers_count || 0;
    const userReach = currentUser?.insights?.reach || 0;

    // Build business filter based on location preferences
    // Don't filter by userType - we want all offers regardless of business user type
    let businessFilter: any = {};

    // Optional city/state filtering
    if (city) {
      businessFilter.city = { $regex: new RegExp(city as string, "i") };
    }
    if (state) {
      businessFilter["manual_location.state"] = { $regex: new RegExp(state as string, "i") };
    }

    console.log("🔍 DEBUG: Building business filter:", businessFilter);

    // Get all unique business IDs from all live offers (don't filter by userType)
    const allLiveOffers = await OfferModel.find({
      isdeleted: false,
      status: "live"
    }).select("business_id").lean();

    console.log("📊 DEBUG: Found", allLiveOffers.length, "live offers total");

    const allOfferBusinessIds = [...new Set(allLiveOffers.map(o => o.business_id?.toString()))].filter(Boolean);

    console.log("🏢 DEBUG: Found", allOfferBusinessIds.length, "unique businesses with live offers");

    // Now filter these businesses by location if needed
    let businesses;
    if (latitude && longitude) {
      businesses = await UserModel.find({
        _id: { $in: allOfferBusinessIds },
        ...businessFilter,
        "location.coordinates": {
          $near: {
            $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
            $maxDistance: 1000000, // 1000km
          },
        },
      }).select("_id").lean();
      console.log("📍 DEBUG: Found", businesses.length, "businesses after location filter");
    } else {
      // Show all businesses across India when no location provided
      businesses = await UserModel.find({
        _id: { $in: allOfferBusinessIds },
        ...businessFilter
      }).select("_id").lean();
      console.log("📍 DEBUG: Found", businesses.length, "businesses (no location filter)");
    }

    const businessIds = businesses.map((business) => business._id.toString());
    console.log("🔍 DEBUG: Final businessIds count:", businessIds.length);
    const bookedOffers = await BookingModel.find({ userId }).select("offerId");
    const bookedOfferIds = bookedOffers.map((booking) => booking.offerId);
    let dateFilter: any = {};
    const today = new Date(new Date().toDateString());

    if (selectedDate) {
      const selected = new Date(new Date(selectedDate as string).toDateString());
      dateFilter = {
        "valid.start": { $lte: selected },
        "valid.end": { $gte: selected },
      };
    } else {
      // Default: only show offers that haven't expired
      dateFilter = {
        "valid.end": { $gte: today },
      };
    }

    const offers = await OfferModel.aggregate([
      {
        $match: {
          business_id: { $in: businessIds.map(id => new mongoose.Types.ObjectId(id)) },
          _id: { $nin: bookedOfferIds },
          isdeleted: false,
          status: "live",
          ...dateFilter,
          ...(search
            ? {
              $or: [
                { name: { $regex: new RegExp(search as string, "i") } },
                { offer_type: { $regex: new RegExp(search as string, "i") } },
              ],
            }
            : {}),
        },
      },


      {
        $lookup: {
          from: "bookings",
          localField: "_id",
          foreignField: "offerId",
          as: "bookings",
        },
      },
      {
        $addFields: {
          acceptedBookings: {
            $size: {
              $filter: {
                input: { $ifNull: ["$bookings", []] }, // 👈 this avoids null input
                as: "booking",
                cond: { $eq: ["$$booking.status", "accepted"] },
              },
            },
          },
        },
      },

      // {
      //   $match: {
      //     $expr: { $lt: ["$acceptedBookings", "$max_booking"] },
      //   },
      // },
      {
        $match: {
          $expr: {
            $or: [
              {
                $and: [
                  { $ne: ["$max_booking", null] },
                  { $lt: ["$acceptedBookings", "$max_booking"] }
                ]
              },
              {
                $or: [
                  { $eq: ["$max_booking", null] },
                  { $not: ["$max_booking"] }
                ]
              }
            ]
          }
        }
      }

      ,

      {
        $lookup: {
          from: "foodtimings",
          localField: "timeId",
          foreignField: "_id",
          as: "foodTimings",
        },
      },

      {
        $lookup: {
          from: "users",
          localField: "business_id",
          foreignField: "_id",
          as: "userDetails",
        },
      },
      { $unwind: "$userDetails" },
      {
        $project: {
          _id: 1,
          name: 1,
          business_id: 1,
          media: 1,
          offer_type: 1,
          offering: 1,
          details: 1,
          min_follower: 1,
          min_reach: 1,
          engagement_rate: 1,
          offDays: 1,
          valid: 1,
          address: 1,
          timeId: 1,
          instagram_reel: 1,
          tags: 1,
          hashtags: 1,
          content_delivery: 1,
          content_guidelines: 1,
          creator_requirement: 1,
          collaboration_type: 1,
          fixed_amount: 1,
          foodTimings: 1,
          bookings: 1,
          acceptedBookings: 1,
          userDetails: 1,
          createdAt: 1,
          updatedAt: 1,
          max_booking: 1,
          ending_type: 1,
          status: 1,
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    console.log("📊 DEBUG: Found", offers.length, "offers from", businessIds.length, "businesses");
    if (offers.length > 0) {
      console.log("📋 Sample Offer Names:", offers.slice(0, 3).map((o: any) => o.name || o.debug_name));
    }

    if (selectedDate) {
      const selectedDay = new Date(selectedDate).toLocaleString('en-US', { weekday: 'long' });
      const offersWithLock = offers.map((offer: any) => {
        const minFollower = offer.min_follower || 0;
        const minReach = offer.min_reach || 0;
        const isOffDay = selectedDay ? offer.offDays?.includes(selectedDay) : false;

        const meetsFollower = userFollowers >= minFollower;
        const meetsReach = userReach >= minReach;
        const formattedMinFollower = minFollower > 900 ? formatIndianNumber(minFollower) : minFollower;
        const formattedMinReach = minReach > 900 ? formatIndianNumber(minReach) : minReach;
        const locked = !(meetsFollower && meetsReach && !isOffDay);
        let lock_reason = null;
        if (locked) {
          if (!meetsFollower && !meetsReach) {
            lock_reason = `You need at least ${formattedMinFollower} followers and ${formattedMinReach} reach to unlock the offer`;
          } else if (!meetsFollower) {
            lock_reason = `You need at least ${formattedMinFollower} followers to unlock the offer`;
          } else if (!meetsReach) {
            lock_reason = `You need at least ${formattedMinReach} reach to unlock the offer`;
          }
        }

        return {
          ...offer,
          lock: locked,
          lock_reason,
        };
      });
      const allOffersLocked = offersWithLock.length > 0 && offersWithLock.every((offer: any) => offer.lock);
      const paginatedOffers = offersWithLock.slice(
        (pageNumber - 1) * limitNumber,
        pageNumber * limitNumber
      );

      const response = {
        totalOffers: offersWithLock.length,
        currentPage: pageNumber,
        totalPages: Math.ceil(offersWithLock.length / limitNumber),
        offers: paginatedOffers,
      };

      if (allOffersLocked) {
        resStatusData(res, "success", "All nearby offers are locked. You need more followers or reach to unlock them.", response);
      } else {
        resStatusData(res, "success", "Offers retrieved successfully", response);
      }
      return;
    }

    const offersWithLock = offers.map((offer: any) => {
      const minFollower = offer.min_follower || 0;
      const minReach = offer.min_reach || 0;
      // const isOffDay = selectedDay ? offer.offDays?.includes(selectedDay) : false;

      const meetsFollower = userFollowers >= minFollower;
      const meetsReach = userReach >= minReach;
      const formattedMinFollower = minFollower > 900 ? formatIndianNumber(minFollower) : minFollower;
      const formattedMinReach = minReach > 900 ? formatIndianNumber(minReach) : minReach;

      const locked = !(meetsFollower && meetsReach);
      let lock_reason = null;
      if (locked) {
        if (!meetsFollower && !meetsReach) {
          lock_reason = `You need at least ${formattedMinFollower} followers and ${formattedMinReach} reach to unlock the offer`;
        } else if (!meetsFollower) {
          lock_reason = `You need at least ${formattedMinFollower} followers to unlock the offer`;
        } else if (!meetsReach) {
          lock_reason = `You need at least ${formattedMinReach} reach to unlock the offer`;
        }
      }

      return {
        ...offer,
        lock: locked,
        lock_reason,
      };
    });
    const allOffersLocked = offersWithLock.length > 0 && offersWithLock.every((offer: any) => offer.lock);
    // Pagination after setting lock flag
    const paginatedOffers = offersWithLock.slice(
      (pageNumber - 1) * limitNumber,
      pageNumber * limitNumber
    );

    const response = {
      totalOffers: offersWithLock.length,
      currentPage: pageNumber,
      totalPages: Math.ceil(offersWithLock.length / limitNumber),
      offers: paginatedOffers,
    };

    if (allOffersLocked) {
      resStatusData(res, "success", "All nearby offers are locked. You need more followers or reach to unlock them.", response);
    } else {
      resStatusData(res, "success", "Offers retrieved successfully", response);
    }
  } catch (error) {
    console.error("Error fetching offers:", error);
    resStatus(res, "false", "Failed to fetch offers");
  }
};

export const editOffer = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const { offerId } = req.query;
  const {
    name,
    details,
    min_reach,
    max_booking,
    restro_type,
    offering,
    address,
    offer_type,
    creator_requirement,
    offDays,
    valid,
    min_follower,
    business_id,
    instagram_reel,
    timeId,
    tags,
    hashtags,
    content_delivery,
    content_guidelines,
    ending_type,
    status,
    collaboration_type,
    fixed_amount,
    engagement_rate,
  } = req.body;

  const files = req.files;
  const mediaFiles = files ? files.map((file: any) => file.location) : [];
  const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
  // const parsedLocation =
  //   typeof address === "string" ? JSON.parse(address) : address;
  const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

  // if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
  //   resStatus(res, "false", "At least one address/location is required.");
  //   return;
  // }

  const locations = parsedLocations.map((loc: any) => ({
    type: loc.type || "Point",
    coordinates: loc.coordinates,
    address: loc.address || "",
  }));
  if (!offerId) {
    resStatus(res, "false", "Offer ID is required.");
    return;
  }

  else if (!["visite", "delivery"].includes(offer_type)) {
    resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
    return;
  }
  else {
    const existingOffer = await OfferModel.findById(offerId);
    if (!existingOffer) {
      resStatus(res, "false", "Offer not found.");
      return;
    }
    const startDate = new Date(parsedvalid.start);
    const endDate = new Date(parsedvalid.end);
    const combinedMedia = [...(existingOffer.media || []), ...mediaFiles];
    const resolvedEditBusinessId =
      typeof business_id === "string" && mongoose.Types.ObjectId.isValid(business_id.trim())
        ? new mongoose.Types.ObjectId(business_id.trim())
        : existingOffer.business_id;
    const updatedOffer = await OfferModel.findByIdAndUpdate(
      offerId,
      {
        name,
        details,
        min_reach,
        max_booking,
        offering,
        restro_type,
        offer_type,
        creator_requirement,
        offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
        address: locations,
        valid: {
          start: startDate,
          end: endDate,
        },
        min_follower,
        engagement_rate: engagement_rate !== undefined && engagement_rate !== "" ? Number(engagement_rate) : 0,
        business_id: resolvedEditBusinessId,
        instagram_reel,
        timeId,
        tags,
        hashtags,
        content_delivery,
        content_guidelines,
        ending_type,
        status,
        ...(collaboration_type === "paid" && fixed_amount
          ? (() => {
              const originalAmt = parseFloat(fixed_amount);
              const netAmt = Math.round(originalAmt * (1 - PLATFORM_COMMISSION_RATE));
              return { fixed_amount: netAmt, original_fixed_amount: originalAmt };
            })()
          : {}),
        ...(mediaFiles.length > 0 && { media: combinedMedia }),
      },
      { new: true }
    );

    if (!updatedOffer) {
      resStatus(res, "false", "Offer not found.");
      return;
    }
    else {
      if (
        updatedOffer.status === "ended" ||
        (updatedOffer.ending_type === "days" &&
          updatedOffer.valid?.end &&
          new Date(updatedOffer.valid.end) < new Date())
      ) {
        await releaseLockedAmountForOffer(updatedOffer, "ended");
      }
      resStatusData(res, "success", "Offer updated successfully", updatedOffer);
    }
  }
};
export const editOfferByBusiness = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const business_id = req.user._id;
  const { offerId } = req.query;
  const {
    name,
    details,
    min_reach,
    max_booking,
    // restro_type,
    offering,
    address,
    offer_type,
    offDays,
    valid,
    min_follower,
    // business_id,
    instagram_reel,
    creator_requirement,
    timeId,
    tags,
    hashtags,
    content_delivery,
    content_guidelines,
    ending_type,
    status,
    collaboration_type,
    fixed_amount,
    engagement_rate,
  } = req.body;

  const files = req.files;
  const mediaFiles = files ? files.map((file: any) => file.location) : [];
  const parsedvalid = typeof valid === "string" ? JSON.parse(valid) : valid;
  // const parsedLocation =
  //   typeof address === "string" ? JSON.parse(address) : address;
  const parsedLocations = typeof address === "string" ? JSON.parse(address) : address;

  // if (!Array.isArray(parsedLocations) || parsedLocations.length === 0) {
  //   resStatus(res, "false", "At least one address/location is required.");
  //   return;
  // }

  const locations = parsedLocations.map((loc: any) => ({
    type: loc.type || "Point",
    coordinates: loc.coordinates,
    address: loc.address || "",
  }));
  if (!offerId) {
    resStatus(res, "false", "Offer ID is required.");
    return;
  }
  else if (!["visite", "delivery"].includes(offer_type)) {
    resStatus(res, "false", "offer_type must be 'visite' or 'delivery'.");
    return;
  }
  else {
    const startDate = new Date(parsedvalid.start);
    const endDate = new Date(parsedvalid.end);
    const updatedOffer = await OfferModel.findByIdAndUpdate(
      offerId,
      {
        name,
        details,
        min_reach,
        max_booking,
        offering,
        // restro_type,
        offer_type,
        creator_requirement,
        offDays: typeof offDays === "string" ? JSON.parse(offDays) : offDays,
        address: locations,
        valid: {
          start: startDate,
          end: endDate,
        },
        min_follower,
        engagement_rate: engagement_rate !== undefined && engagement_rate !== "" ? Number(engagement_rate) : 0,
        business_id,
        instagram_reel,
        timeId,
        tags,
        hashtags,
        content_delivery,
        content_guidelines,
        ending_type,
        status,
        ...(collaboration_type === "paid" && fixed_amount
          ? (() => {
              const originalAmt = parseFloat(fixed_amount);
              const netAmt = Math.round(originalAmt * (1 - PLATFORM_COMMISSION_RATE));
              return { fixed_amount: netAmt, original_fixed_amount: originalAmt };
            })()
          : {}),
        ...(mediaFiles.length > 0 && { media: mediaFiles }),
      },
      { new: true }
    );

    if (!updatedOffer) {
      resStatus(res, "false", "Offer not found.");
      return;
    }
    else {
      if (
        updatedOffer.status === "ended" ||
        (updatedOffer.ending_type === "days" &&
          updatedOffer.valid?.end &&
          new Date(updatedOffer.valid.end) < new Date())
      ) {
        await releaseLockedAmountForOffer(updatedOffer, "ended");
      }
      resStatusData(res, "success", "Offer updated successfully", updatedOffer);
    }
  }
};
export const deleteOffer = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const { offerId } = req.query;
  if (!offerId) {
    resStatus(res, "false", "Offer ID is required.");
    return;
  }

  try {
    const offer = await OfferModel.findById(offerId);
    if (!offer) {
      resStatus(res, "false", "Offer not found.");
      return;
    }

    if (offer.isdeleted) {
      resStatus(res, "false", "Offer is already deleted.");
      return;
    }

    // Mark the offer as deleted
    offer.isdeleted = true;

    // Release locked security deposit/payment for deleted offer
    await releaseLockedAmountForOffer(offer, "deleted");

    resStatusData(res, "success", "Offer deleted successfully", offer);
  } catch (error: any) {
    console.error("Error deleting offer:", error);
    resStatus(res, "false", error.message || "Failed to delete offer");
  }
};

export const showOfferByID = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.query;
    if (!id) {
      resStatus(res, "false", "Offer ID is required.");
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      resStatus(res, "false", "Invalid Offer ID format.");
    }
    const offerData = await OfferModel.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(id) },
      },
      {
        $lookup: {
          from: "users",
          localField: "adminId",
          foreignField: "_id",
          as: "adminDetails",
        },
      },
      {
        $unwind: {
          path: "$adminDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "foodtimings",
          localField: "adminId",
          foreignField: "userId",
          as: "foodTimings",
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          media: 1,
          offDays: 1,
          offering: 1,
          details: 1,
          offer_type: 1,
          business_id: 1,
          instagram_reel: 1,
          tags: 1,
          hashtags: 1,
          content_delivery: 1,
          content_guidelines: 1,
          min_reach: 1,
          min_follower: 1,
          engagement_rate: 1,
          collaboration_type: 1,
          fixed_amount: 1,
          original_fixed_amount: 1,
          foodTimings: 1,
        },
      },
    ]);
    if (!offerData.length) {
      resStatus(res, "false", "No offer found with the provided ID.");
    }
    const offer = offerData[0];
    // Business/admin see the original entered amount; creators see the net post-commission amount
    if (offer && offer.collaboration_type === "paid") {
      const isBusinessView = req.user?.userType === "business" || req.user?.userType === "admin";
      if (isBusinessView) {
        offer.fixed_amount = offer.original_fixed_amount;
      }
    }
    const response = { offer };
    resStatusData(res, "success", "Offer retrieved successfully.", response);
  } catch (error) {
    console.error("Error fetching offer:", error);
    resStatus(res, "false", "An error occurred while fetching data.");
  }
};
export const Feedback = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  const userId = req.user._id;
  const { bookingId, appFeedback, restroFeedback } = req.body;
  // Accept the content link under common key variants and as a string or an array of links
  const rawContentLink =
    req.body.contentLink ?? req.body.content_link ?? req.body.contentLinks ?? req.body.contentlink;
  const contentLink = (Array.isArray(rawContentLink) ? rawContentLink : [rawContentLink])
    .filter((l: any) => typeof l === "string" && l.trim() !== "")
    .map((l: string) => l.trim())
    .join("\n");
  if (!bookingId) {
    resStatus(res, "false", "Booking ID is required.");
    return;
  } else {
    const bookingExists = await BookingModel.findById(bookingId);
    if (!bookingExists) {
      resStatus(res, "false", "Booking not found.");
      return;
    } else if (!appFeedback && !restroFeedback) {
      resStatus(
        res,
        "false",
        "At least one feedback field (app or restaurant) is required."
      );
      return;
    }
    else if (!contentLink) {
      resStatus(
        res,
        "false",
        "Content link feedback is required."
      );
      return;

    } else {
      const newFeedback = new influencerRating({
        influencerId: userId,
        bookingId,
        appFeedback,
        restroFeedback,
        contentLink,
        feedbackStatus: true,
        feedbackType: 'admin',
      });
      await newFeedback.save();
      const updatedBooking = await BookingModel.findByIdAndUpdate(
        bookingId,
        {
          review: true,
          status: "past"
        },
        { new: true }
      );
      const resId = updatedBooking?.restoId;
      const offId = updatedBooking?.offerId;
      const offer = await UserModel.findById(offId);
      const restoUser = await UserModel.findById(resId);
      const playerIDs: string[] = restoUser?.playerId || ["d4f36cc6-f7bb-4b0f-bc01-c04c7509a247"];
      const title = "Booking Completed";
      const notificationMessage = "Booking has been Completed by the creator.";
      const imageUrl = "image/download.png";
      if (restoUser?.email) {
        const username = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim();
        await sendBookingCompleteEmailMailgun(
          restoUser.email,
          offer?.name || "Offer",
          username,
          "Booking Completed"
        );
      }
      for (const playerID of playerIDs) {
        await sendNotification(playerID, title, notificationMessage, imageUrl, "user");
      }
      resStatusData(
        res,
        "success",
        "Feedback submitted successfully.",
        newFeedback
      );
    }
  }
};
export const adminFeedback = async (req: Request | any, res: Response) => {
  const adminId = req.user._id;
  const adminType = req.user.userType;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  let matchCondition: any = { feedbackType: "admin" };

  if (adminType === "business") {
    const bookings = await BookingModel.find({ restoId: adminId }).select("_id");
    const bookingIds = bookings.map((b) => b._id);
    matchCondition.bookingId = { $in: bookingIds };
  }

  try {
    const totalCount = await influencerRating.countDocuments(matchCondition);

    const feedbacks = await influencerRating.aggregate([
      { $match: matchCondition },

      {
        $lookup: {
          from: "users",
          localField: "influencerId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },

      {
        $lookup: {
          from: "bookings",
          localField: "bookingId",
          foreignField: "_id",
          as: "booking",
        },
      },
      { $unwind: { path: "$booking", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "offers",
          localField: "booking.offerId",
          foreignField: "_id",
          as: "offer",
        },
      },
      { $unwind: { path: "$offer", preserveNullAndEmptyArrays: true } },

      {
        $project: {
          _id: 1,
          status: 1,
          bookingId: 1,
          restroFeedback: 1,
          appFeedback: 1,
          contentLink: { $ifNull: ["$contentLink", "$content_link"] },
          createdAt: 1,
          "user.firstName": 1,
          "user.lastName": 1,
          "user.name": 1,
          "user.instagram": 1,
          offer: 1, // <-- includes all fields from the offer document
        },
      },

      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);

    if (!feedbacks.length) {
      resStatus(res, "false", "No feedback");
      return;
    }

    resStatusData(res, "success", "Users feedback retrieved successfully.", {
      feedbacks,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error("Error fetching admin feedback:", error);
    resStatus(res, "false", "An error occurred while retrieving feedback");
  }
};

// export const adminFeedback = async (req: Request | any, res: Response) => {
//   const adminId = req.user._id;
//   const adminType = req.user.userType;
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 10;
//   const skip = (page - 1) * limit;
//   let matchCondition: any = { feedbackType: "admin" };
//   if (adminType === "business") {
//     const bookings = await BookingModel.find({ restoId: adminId }).select("_id");
//     const bookingIds = bookings.map((b) => b._id);
//     matchCondition.bookingId = { $in: bookingIds };
//   }

//   try {
//     // Count total feedbacks for pagination metadata
//     const totalCount = await influencerRating.countDocuments(matchCondition);

//     const feedbacks = await influencerRating.aggregate([
//       { $match: matchCondition },
//       {
//         $lookup: {
//           from: "users",
//           localField: "influencerId",
//           foreignField: "_id",
//           as: "user",
//         },
//       },
//       { $unwind: "$user" },
//       {
//         $project: {
//           _id: 1,
//           status: 1,
//           bookingId: 1,
//           restroFeedback: 1,
//           appFeedback: 1,
//           createdAt: 1,
//           "user.name": 1,
//           'user.firstName': 1,
//           "user.lastName": 1,
//           "user.instagram": 1,
//         },
//       },
//       { $sort: { createdAt: -1 } },
//       { $skip: skip },
//       { $limit: limit },
//     ]);

//     if (!feedbacks.length) {
//       resStatus(res, "false", "No feedback");
//       return;
//     }

//     resStatusData(res, "success", "Users feedback retrieved successfully.", {
//       feedbacks,
//       totalCount,
//       currentPage: page,
//       totalPages: Math.ceil(totalCount / limit),
//     });
//   } catch (error) {
//     console.error("Error fetching admin feedback:", error);
//     resStatus(res, "false", "An error occurred while retrieving feedback");
//   }
// };
export const deleteOfferImage = async (req: Request, res: Response) => {
  try {
    const { offerId, imageUrl } = req.body;
    if (!offerId || !imageUrl) {
      return res
        .status(400)
        .json({
          success: false,
          message: "offerId and imageUrl are required.",
        });
    }
    const offer = await OfferModel.findById(offerId);
    if (!offer) {
      return res
        .status(404)
        .json({ success: false, message: "Offer not found." });
    }
    if (!offer.media.includes(imageUrl)) {
      return res
        .status(400)
        .json({ success: false, message: "Image not found in offer media." });
    }
    offer.media = offer.media.filter((url: string) => url !== imageUrl);
    await offer.save();
    const imageKey = imageUrl.split(`${process.env.AWS_S3_BUCKET_NAME}/`)[1];
    return res
      .status(200)
      .json({ success: true, message: "Image deleted successfully." });
  } catch (error) {
    console.error("Error deleting image:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
};

/**
 * PHASE 5: Universal Search
 * Search offers by multiple criteria
 */
export const universalSearch = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  try {
    const {
      query,
      city,
      collaboration_type,
      restro_type,
      offer_type,
      min_amount,
      max_amount,
      page = 1,
      limit = 20
    } = req.query;

    const searchFilter: any = {
      status: "live",
      isdeleted: false,
    };

    // Text search across multiple fields
    if (query) {
      searchFilter.$or = [
        { name: { $regex: query, $options: "i" } },
        { details: { $regex: query, $options: "i" } },
        { offering: { $regex: query, $options: "i" } },
        { tags: { $regex: query, $options: "i" } },
        { hashtags: { $regex: query, $options: "i" } },
        { content_guidelines: { $regex: query, $options: "i" } },
        { creator_requirement: { $regex: query, $options: "i" } },
      ];
    }

    // Location filter
    if (city) {
      searchFilter["address.address"] = { $regex: city, $options: "i" };
    }

    // Collaboration type filter (milestone | paid)
    if (collaboration_type && ["milestone", "paid"].includes(collaboration_type)) {
      searchFilter.collaboration_type = collaboration_type;
    }

    // Restaurant type filter (luxury | ordinary)
    if (restro_type && ["luxury", "ordinary"].includes(restro_type)) {
      searchFilter.restro_type = restro_type;
    }

    // Offer type filter (visite | delivery)
    if (offer_type && ["visite", "delivery"].includes(offer_type)) {
      searchFilter.offer_type = offer_type;
    }

    // Amount range filter (for paid collaborations)
    if (min_amount || max_amount) {
      searchFilter.fixed_amount = {};
      if (min_amount) searchFilter.fixed_amount.$gte = Number(min_amount);
      if (max_amount) searchFilter.fixed_amount.$lte = Number(max_amount);
    }

    const offers = await OfferModel.find(searchFilter)
      .populate("business_id", "firstName lastName profileImage city address email number")
      .populate("timeId")
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await OfferModel.countDocuments(searchFilter);

    resStatusData(res, "success", "Search results", {
      offers,
      count: offers.length,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    console.error("Universal search error:", error);
    resStatus(res, "false", error.message || "Search failed");
  }
};

/**
 * PHASE 5: Get Paid Collaborations
 * Get all paid collaboration offers
 */
export const getPaidCollaborations = async (
  req: Request | any,
  res: Response
): Promise<void> => {
  try {
    const {
      city,
      min_amount,
      max_amount,
      page = 1,
      limit = 20
    } = req.query;

    const filter: any = {
      collaboration_type: "paid",
      status: "live",
      isdeleted: false,
    };

    if (city) {
      filter["address.address"] = { $regex: city, $options: "i" };
    }

    if (min_amount || max_amount) {
      filter.fixed_amount = {};
      if (min_amount) filter.fixed_amount.$gte = Number(min_amount);
      if (max_amount) filter.fixed_amount.$lte = Number(max_amount);
    }

    const offers = await OfferModel.find(filter)
      .populate("business_id", "firstName lastName profileImage city address")
      .populate("timeId")
      .sort({ fixed_amount: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await OfferModel.countDocuments(filter);

    resStatusData(res, "success", "Paid collaborations fetched", {
      offers,
      count: offers.length,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    console.error("Get paid collaborations error:", error);
    resStatus(res, "false", error.message || "Failed to fetch paid collaborations");
  }
};