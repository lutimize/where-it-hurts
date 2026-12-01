// Body map geometry (viewBox 0 0 200 430). Region ids always name the PATIENT'S own side:
// in the front view the patient's right is on the viewer's left; in the back view it is on the
// viewer's right. Each view says which side label goes on the viewer's left.

const ellipse = (cx, cy, rx, ry) =>
  `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

const NECK = 'M88 60 H112 V84 H88 Z';
const ARM_VIEWER_LEFT = 'M56 90 L42 96 L24 222 L40 226 L58 148 Z';
const ARM_VIEWER_RIGHT = 'M144 90 L158 96 L176 222 L160 226 L142 148 Z';
const HAND_VIEWER_LEFT = ellipse(31, 242, 10, 15);
const HAND_VIEWER_RIGHT = ellipse(169, 242, 10, 15);

export const VIEWS = {
  front: {
    leftLabel: 'side_right',
    rightLabel: 'side_left',
    regions: [
      { id: 'head', d: ellipse(100, 34, 24, 28) },
      { id: 'neck', d: NECK },
      { id: 'chest_r', d: 'M58 90 Q60 84 70 84 H100 V150 H62 Z' },
      { id: 'chest_l', d: 'M142 90 Q140 84 130 84 H100 V150 H138 Z' },
      { id: 'abd_upper', d: 'M62 150 H138 L136 190 H64 Z' },
      { id: 'abd_lr', d: 'M64 190 H100 V234 H66 Z' },
      { id: 'abd_ll', d: 'M136 190 H100 V234 H134 Z' },
      { id: 'groin', d: 'M66 234 H134 L126 262 H74 Z' },
      { id: 'arm_r', d: ARM_VIEWER_LEFT },
      { id: 'arm_l', d: ARM_VIEWER_RIGHT },
      { id: 'hand_r', d: HAND_VIEWER_LEFT },
      { id: 'hand_l', d: HAND_VIEWER_RIGHT },
      { id: 'leg_r', d: 'M74 262 H99 L96 398 H79 Z' },
      { id: 'leg_l', d: 'M101 262 H126 L121 398 H104 Z' },
      { id: 'foot_r', d: 'M79 400 H96 V413 Q96 418 91 418 H67 Q62 418 65 413 Z' },
      { id: 'foot_l', d: 'M104 400 H121 L135 413 Q138 418 133 418 H109 Q104 418 104 413 Z' },
    ],
  },
  back: {
    leftLabel: 'side_left',
    rightLabel: 'side_right',
    regions: [
      { id: 'head_back', d: ellipse(100, 34, 24, 28) },
      { id: 'neck_back', d: NECK },
      { id: 'back_upper', d: 'M58 90 Q60 84 70 84 H130 Q140 84 142 90 L138 168 H62 Z' },
      { id: 'back_lower_l', d: 'M62 168 H100 V234 H66 Z' },
      { id: 'back_lower_r', d: 'M138 168 H100 V234 H134 Z' },
      { id: 'buttocks', d: 'M66 234 H134 L129 272 H71 Z' },
      { id: 'arm_l', d: ARM_VIEWER_LEFT },
      { id: 'arm_r', d: ARM_VIEWER_RIGHT },
      { id: 'hand_l', d: HAND_VIEWER_LEFT },
      { id: 'hand_r', d: HAND_VIEWER_RIGHT },
      { id: 'legback_l', d: 'M72 272 H99 L96 414 H78 Z' },
      { id: 'legback_r', d: 'M101 272 H128 L122 414 H104 Z' },
    ],
  },
};

// Canonical order for summaries: head to feet, front before back.
export const REGION_ORDER = [
  'head', 'head_back', 'neck', 'neck_back', 'chest_r', 'chest_l', 'back_upper', 'abd_upper',
  'abd_lr', 'abd_ll', 'back_lower_r', 'back_lower_l', 'groin', 'buttocks', 'arm_r', 'arm_l',
  'hand_r', 'hand_l', 'leg_r', 'leg_l', 'legback_r', 'legback_l', 'foot_r', 'foot_l',
];
