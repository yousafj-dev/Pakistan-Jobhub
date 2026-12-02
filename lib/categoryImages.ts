/**
 * Category photos — license-free images (CC0 / CC BY / CC BY-SA /
 * public domain) sourced via Openverse from Flickr, Wikimedia
 * Commons, Rawpixel and StockSnap. Every URL was verified live
 * (HTTP 200, image content-type) and visually checked against its
 * category on 2026-12-02. Credits are rendered in the site footer.
 */
export interface CategoryImage {
  url: string;
  credit: string;
  sourceUrl: string;
}

export const categoryImages: Record<string, CategoryImage> = {
  "accounts": {
    url: "https://live.staticflickr.com/5292/5512347305_20dda91167_b.jpg",
    credit: "Photo by kenteegardin (CC BY-SA 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/26373139@N08/5512347305",
  },
  "administration-hr": {
    url: "https://live.staticflickr.com/65535/54397912815_78a3b5a1f3_b.jpg",
    credit: "Photo by Aberdeen Proving Ground (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/46262306@N04/54397912815",
  },
  "banking-finance": {
    url: "https://cdn.stocksnap.io/img-thumbs/960w/JONMP7TPGK.jpg",
    credit: "Photo by Wilfred Iven (CC0 1.0) via StockSnap",
    sourceUrl: "https://stocksnap.io/photo/accounting-finance-JONMP7TPGK",
  },
  "construction": {
    url: "https://live.staticflickr.com/7371/12101321055_1c84cd34e6_b.jpg",
    credit: "Photo by Amsterdam free photos & pictures of the Dutch city (CC0 1.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/104736837@N03/12101321055",
  },
  "customer-support": {
    url: "https://live.staticflickr.com/1632/24704515719_3a89353ffa_b.jpg",
    credit: "Photo by aqua.mech (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/137169575@N04/24704515719",
  },
  "engineering": {
    url: "https://images.rawpixel.com/image_1300/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2ZsMzIzNzIwOTQ0NjUtaW1hZ2Uta3UzdmJqZTEuanBn.jpg",
    credit: "Photo by Bureau of Safety and Environmental Enforcement (CC0 1.0) via Rawpixel",
    sourceUrl: "https://www.rawpixel.com/image/4040372/day-the-life-inspector",
  },
  "entry-level": {
    url: "https://live.staticflickr.com/8286/7658165122_12d1f71e0b_b.jpg",
    credit: "Photo by CollegeDegrees360 (CC BY-SA 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/83633410@N07/7658165122",
  },
  "government-public-sector": {
    url: "https://live.staticflickr.com/3227/2993535657_feb9ac2f77_b.jpg",
    credit: "Photo by dbking (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/65193799@N00/2993535657",
  },
  "hospitality": {
    url: "https://upload.wikimedia.org/wikipedia/commons/8/8d/Princess_Luxury_Hotels_-_Front_Desk.jpg",
    credit: "Photo by Mrkunmee (CC BY-SA 4.0) via Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/w/index.php?curid=95923806",
  },
  "internships": {
    url: "https://live.staticflickr.com/3907/14408940363_2c187fa1f5_b.jpg",
    credit: "Photo by citirecruitment (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/125303894@N06/14408940363",
  },
  "it-software": {
    url: "https://live.staticflickr.com/3014/2907871023_ee95cc10a1_b.jpg",
    credit: "Photo by Wonderlane (CC0 1.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/71401718@N00/2907871023",
  },
  "manufacturing": {
    url: "https://live.staticflickr.com/4062/4436343521_073cf18989.jpg",
    credit: "Photo by bobu (CC BY-SA 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/68406347@N00/4436343521",
  },
  "media-design": {
    url: "https://live.staticflickr.com/5091/5535804809_c98292fa6e_b.jpg",
    credit: "Photo by soelin (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/29953239@N07/5535804809",
  },
  "medical-healthcare": {
    url: "https://live.staticflickr.com/2500/4058808950_11be8e4061_b.jpg",
    credit: "Photo by Seattle Municipal Archives (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/24256351@N04/4058808950",
  },
  "private-sector": {
    url: "https://live.staticflickr.com/7063/6927640425_67b4b9b76f_b.jpg",
    credit: "Photo by Chris Hunkeler (CC BY-SA 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/14913305@N00/6927640425",
  },
  "retail": {
    url: "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZmw0MzA5MTk4NDEyNS1pbWFnZS1rdHdtemE0ay5qcGc.jpg",
    credit: "Photo by Unknown (CC0 1.0) via Rawpixel",
    sourceUrl: "https://www.rawpixel.com/image/4021813/photo-image-people-food-shopping",
  },
  "sales-marketing": {
    url: "https://live.staticflickr.com/7336/9679505500_f1c68272ac_b.jpg",
    credit: "Photo by Les Roches (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/36972190@N06/9679505500",
  },
  "teaching-education": {
    url: "https://live.staticflickr.com/7433/12212474014_523cd63525.jpg",
    credit: "Photo by www.ilmicrofono.it (CC BY 2.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/115089924@N02/12212474014",
  },
  "transport-logistics": {
    url: "https://live.staticflickr.com/65535/50253807422_d964611b9f_b.jpg",
    credit: "Photo by USDAgov (Public Domain Mark 1.0) via Flickr",
    sourceUrl: "https://www.flickr.com/photos/41284017@N08/50253807422",
  },
  "work-from-home": {
    url: "https://upload.wikimedia.org/wikipedia/commons/a/a4/Working_from_home_-_laptop_in_front_of_tv.jpg",
    credit: "Photo by Microbiz Mag (CC BY 2.0) via Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/w/index.php?curid=99234724",
  },
};
