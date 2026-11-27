requirements for a progressive web application targeted at the iPad designed to display chordpro files and a metronome

Goal: have a progressive web application that can run on an ipad that
- the app should be called khord
- the icon should be a two eight notes or similar
- it should be installable to the ipad home screen
- it must be able to run offline, displaying setlists and chordpro files
- it should use IndexedDB for storage
- look good on a 2:3 aspect ratio, only portrait mode is needed
- no accesibility support is required
- there should at least three views,
  1) library view that lists all the setlists and songs in the library, maybe two columns, once for each type of data
  2) setlist view, when a setlists is selected show the sets, their names and the songs in them in order
  3) song view, when a song is selected from the library view, or the set list view, or by swiping left or right from a song in a setlist to movbe to the prior/next song

- holds setlists and chordpro files (chordpro files may be called songs)
- contains a library of chordpro files for songs
- support adding or updating a song in the library by loading a chordpro files
- there should be a way to delete a song from the library
- when a duplicate song (same title) is loaded prompt to overwrite or cancel?
- songs can be loaded directly from the library (outside of a setlist context)

- supports creating multiple setlists out of those songs (by selecting them from the library of songs by song title)
- setlists have a name and consist of one or more sets, each set having a name and multiple chorpro files
 for example "party setlist" containing three sets "set 1" "set 2" and "encore" each with songs in it
- songs can be in multiple setlists


- when a song is displayed have a visible (but not audible) metronome at the top
- there should be a play or start button that starts the metronome animation and scrolling of the song
- have long songs that are longer than the display scroll up as they are played by the user
- the rate of scrolling should be based on the songs duration and assuming an equal time per line of the file such that
  in the beginning the first line is displayed at the top and by the end the last line is displayed at the bottom
- The `{duration:}` field appears in two formats across the sample files (`3:25` vs `207`) — both need to be handled
- the user cannot adjust the scroll speed
- when the song reaches the end of it's duration the scrolling stops but the metronome continues, it does not automatically advance to the next song, the user must mannually swipe to the next song
- support restarting a song's playback or moving the scrolling forward  or back
- move to the next/prior song in a setlist

- display metadata about the song from the chordpro file such as title, tempo, key, artist
- have a page that shows the songs in the setlist and supports adding/removing songs
- have a page that shows the full library of songs sorted by title alphabetically

- some examples of chordpro files are in this directory with .chordpro endings
- have an option to display text in a square bracket such as chords either above the line as is typical or not at all (hidden) the hidden setting is useful for drummers who may want the lyrics but not need the chords
- when displaying chordpro files display lines starting with an * as comments and display them in a different color
- when displaying chordpro files display special chordpro data (inside curly braces) such as start_of_verse or soc (start_of_chours) in a different color, display all of them except for end_of_* type directives
- if there is no tempo in the chordpro file hide or grey out the metronome
- if The `{key:}` directive is found it can be displayed as metadata?


- the metronome should consist of a moving object between two visible bounds, such as a puck sliding between two bounding walls, this allows the user to more clearly predict when the next beat will occur by seeing where the moving object is, its velocity, and where the boundary is.

Consider the GUI of the khord app, the top section displays the song title, artist, tempo, etc, followed by a four dot metronome and then the previous, rewind, start, next buttons. Please prototype four different updated designs for the GUI, they should:
-  make good use of the space, saving the most space for the lyrics
- have a metronome that consists of a moving object between two visible bounds, such as a puck sliding between two bounding walls, or a ball bouncing up and down on the side, this allows the user to more clearly predict when the next beat will occur by seeing where the moving object is, its velocity, and where the boundary is.
- be clean, modern and astetically pleasing

for the khord app is there a way to add support for importing a setlist from a list of song titles and set names? should it be by loading a file or could it be drag and dropping a text selection, copy paste?
