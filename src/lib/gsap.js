import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Single place to register plugins — import gsap from here, never from "gsap".
gsap.registerPlugin(CustomEase, ScrambleTextPlugin, ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });
CustomEase.create("pk", "0.625, 0.05, 0, 1");

export { gsap, ScrollTrigger, SplitText };
