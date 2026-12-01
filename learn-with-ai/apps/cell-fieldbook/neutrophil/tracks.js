/*
 * Centroids from the MMV Lab ComplexEye example movie of human neutrophils.
 * Original: https://github.com/MMV-Lab/complex_eye_analysis/tree/8d5eed58a92fa0e4064ec8e7b680cc9e762e214d
 * data/tracks/example_trackslayer.npy contains ID, frame, row, column.
 * 02_tracking.py defines columns; 03_export_metrics.py supplies calibration.
 * frames.png is a horizontal strip of data/raw/example.tiff. Each tile is
 * 250 x 190 pixels, with original orientation and a single grayscale display
 * stretch across all frames (19 maps to black, 161 maps to white).
 * All samples retained, with coordinates reordered to [frame, x_px, y_px].
 * Pixel origin is top left; time zero is the first recorded frame.
 * This example supplies no gradient direction or donor/condition assignment.
 *
 * BSD 3-Clause License
 *
 * Copyright (c) 2022, Microscopy Machine Vision Group
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * 3. Neither the name of the copyright holder nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
const neutrophilTracks = {
  secondsPerFrame: 8,
  pixelsPerMicron: 1.56,
  tracks: [
    { id: 0, points: [[0, 85, 23], [1, 87, 24], [2, 87, 15], [3, 87, 16], [4, 85, 17], [5, 81, 21], [6, 77, 13], [7, 70, 13], [8, 69, 6], [9, 61, 6]] },
    { id: 1, points: [[0, 210, 79], [1, 207, 74], [2, 206, 71], [3, 200, 69], [4, 196, 64], [5, 193, 58], [6, 188, 54], [7, 185, 51], [8, 183, 47], [9, 178, 42], [10, 177, 40]] },
    { id: 2, points: [[0, 42, 79], [1, 44, 78], [2, 39, 76], [3, 42, 72], [4, 43, 71], [5, 43, 71], [6, 44, 71], [7, 47, 65], [8, 49, 60], [9, 53, 54], [10, 55, 49]] },
    { id: 3, points: [[0, 147, 89], [1, 150, 82], [2, 152, 79], [3, 148, 82], [4, 147, 82], [5, 150, 81], [6, 151, 78], [7, 154, 74], [8, 157, 71], [9, 161, 68], [10, 165, 65]] },
    { id: 4, points: [[0, 130, 94], [1, 126, 85], [2, 122, 80], [3, 117, 76], [4, 116, 72], [5, 113, 68], [6, 108, 65], [7, 103, 64], [8, 99, 58], [9, 93, 53], [10, 88, 49]] },
    { id: 5, points: [[0, 191, 141], [1, 188, 134], [2, 184, 133], [3, 180, 130], [4, 174, 128], [5, 173, 123], [6, 169, 120], [7, 168, 117], [8, 162, 114], [9, 160, 112], [10, 155, 108]] },
    { id: 6, points: [[0, 246, 175], [1, 244, 169], [2, 242, 168], [3, 240, 166], [4, 237, 165], [5, 234, 167], [6, 234, 171], [7, 238, 174], [8, 240, 172], [9, 243, 173], [10, 245, 173]] }
  ]
};
