// Flash Cards App
class FlashCardApp {
    constructor() {
        this.cards = this.loadCards();
        this.editingCardId = null;
        this.studyMode = false;
        this.whatYouKnowMode = false;
        this.testMode = false;
        this.currentStudyIndex = 0;
        this.currentTestIndex = 0;
        this.testResults = this.loadTestResults();
        this.testModeQuestions = [];
        this.currentTestQuestionIndex = 0;
        this.testModeScore = { correct: 0, incorrect: 0, total: 0 };
        this.testModeAnswers = []; // Track user answers
        this.studyDeck = []; // Weighted deck for study mode (deprecated, kept for compatibility)
        this.studyHistory = []; // History of cards shown in study mode
        this.currentStudyCard = null; // Current card being shown
        this.init();
    }

    init() {
        // Initialize with SAT words if no cards exist or if default words haven't been loaded
        const hasDefaultWords = localStorage.getItem('hasDefaultWords');
        if (this.cards.length === 0 || !hasDefaultWords) {
            // Merge default words with existing cards, avoiding duplicates
            const defaultWords = this.getDefaultSATWords();
            const existingIds = new Set(this.cards.map(c => c.id));
            const newDefaultWords = defaultWords.filter(w => !existingIds.has(w.id));
            this.cards = [...this.cards, ...newDefaultWords];
            localStorage.setItem('hasDefaultWords', 'true');
            this.saveCards();
        }
        this.renderCards();
        this.setupEventListeners();
    }

    getDefaultSATWords() {
        return [
            { id: '1', front: 'Abate', back: 'To reduce in amount, degree, or intensity; to lessen' },
            { id: '2', front: 'Aberration', back: 'A departure from what is normal or expected; a deviation' },
            { id: '3', front: 'Abhor', back: 'To regard with disgust and hatred' },
            { id: '4', front: 'Abstain', back: 'To restrain oneself from doing or enjoying something' },
            { id: '5', front: 'Acclaim', back: 'Praise enthusiastically and publicly' },
            { id: '6', front: 'Acumen', back: 'The ability to make good judgments and quick decisions' },
            { id: '7', front: 'Admonish', back: 'To warn or reprimand firmly; to advise or urge earnestly' },
            { id: '8', front: 'Aesthetic', back: 'Concerned with beauty or artistic taste' },
            { id: '9', front: 'Affable', back: 'Friendly, good-natured, and easy to talk to' },
            { id: '10', front: 'Aggregate', back: 'A whole formed by combining several separate elements' },
            { id: '11', front: 'Alacrity', back: 'Brisk and cheerful readiness; eagerness' },
            { id: '12', front: 'Alleviate', back: 'To make suffering, deficiency, or a problem less severe' },
            { id: '13', front: 'Amalgamate', back: 'To combine or unite to form one organization or structure' },
            { id: '14', front: 'Ambiguous', back: 'Having more than one possible meaning; unclear' },
            { id: '15', front: 'Ameliorate', back: 'To make something bad or unsatisfactory better' },
            { id: '16', front: 'Anachronism', back: 'Something or someone that is not in its correct historical time' },
            { id: '17', front: 'Analogous', back: 'Comparable in certain respects; similar' },
            { id: '18', front: 'Anarchy', back: 'A state of disorder due to absence of authority' },
            { id: '19', front: 'Anomaly', back: 'Something that deviates from what is standard or expected' },
            { id: '20', front: 'Antipathy', back: 'A deep-seated feeling of dislike; aversion' },
            { id: '21', front: 'Apathy', back: 'Lack of interest, enthusiasm, or concern' },
            { id: '22', front: 'Arbitrary', back: 'Based on random choice or personal whim, rather than reason' },
            { id: '23', front: 'Archaic', back: 'Very old or old-fashioned; belonging to an earlier period' },
            { id: '24', front: 'Arduous', back: 'Involving or requiring strenuous effort; difficult' },
            { id: '25', front: 'Articulate', back: 'Having or showing the ability to speak fluently and coherently' },
            { id: '26', front: 'Ascetic', back: 'Characterized by severe self-discipline and abstention from indulgence' },
            { id: '27', front: 'Assiduous', back: 'Showing great care and perseverance' },
            { id: '28', front: 'Assuage', back: 'To make an unpleasant feeling less intense; to satisfy' },
            { id: '29', front: 'Astute', back: 'Having or showing an ability to accurately assess situations' },
            { id: '30', front: 'Atypical', back: 'Not representative of a type, group, or class' },
            { id: '31', front: 'Audacious', back: 'Showing a willingness to take surprisingly bold risks' },
            { id: '32', front: 'Austere', back: 'Severe or strict in manner, attitude, or appearance' },
            { id: '33', front: 'Avarice', back: 'Extreme greed for wealth or material gain' },
            { id: '34', front: 'Benevolent', back: 'Well meaning and kindly; charitable' },
            { id: '35', front: 'Bolster', back: 'To support or strengthen; to prop up' },
            { id: '36', front: 'Bombastic', back: 'High-sounding but with little meaning; inflated' },
            { id: '37', front: 'Cacophony', back: 'A harsh, discordant mixture of sounds' },
            { id: '38', front: 'Candid', back: 'Truthful and straightforward; frank' },
            { id: '39', front: 'Capricious', back: 'Given to sudden and unaccountable changes of mood or behavior' },
            { id: '40', front: 'Censure', back: 'To express severe disapproval of, typically in a formal statement' },
            { id: '41', front: 'Chicanery', back: 'The use of trickery to achieve a political, financial, or legal purpose' },
            { id: '42', front: 'Coalesce', back: 'To come together to form one mass or whole' },
            { id: '43', front: 'Cogent', back: 'Clear, logical, and convincing' },
            { id: '44', front: 'Commensurate', back: 'Corresponding in size or degree; in proportion' },
            { id: '45', front: 'Compendium', back: 'A collection of concise but detailed information about a subject' },
            { id: '46', front: 'Complacent', back: 'Showing smug or uncritical satisfaction with oneself' },
            { id: '47', front: 'Concede', back: 'To admit that something is true or valid after first denying it' },
            { id: '48', front: 'Convoluted', back: 'Extremely complex and difficult to follow' },
            { id: '49', front: 'Corroborate', back: 'To confirm or give support to a statement, theory, or finding' },
            { id: '50', front: 'Credulous', back: 'Having or showing too great a readiness to believe things' },
            { id: '51', front: 'Debilitate', back: 'To make someone weak and infirm' },
            { id: '52', front: 'Decorous', back: 'In keeping with good taste and propriety; polite and restrained' },
            { id: '53', front: 'Defame', back: 'To damage the good reputation of someone; slander or libel' },
            { id: '54', front: 'Deference', back: 'Humble submission and respect' },
            { id: '55', front: 'Delineate', back: 'To describe or portray something precisely' },
            { id: '56', front: 'Demagogue', back: 'A political leader who seeks support by appealing to popular desires and prejudices' },
            { id: '57', front: 'Denounce', back: 'To publicly declare to be wrong or evil' },
            { id: '58', front: 'Depravity', back: 'Moral corruption; wickedness' },
            { id: '59', front: 'Deride', back: 'To express contempt for; ridicule' },
            { id: '60', front: 'Derivative', back: 'Imitative of the work of another person, and usually disapproved of for that reason' },
            { id: '61', front: 'Desiccate', back: 'To remove the moisture from something; to dry out' },
            { id: '62', front: 'Desultory', back: 'Lacking a plan, purpose, or enthusiasm; random' },
            { id: '63', front: 'Deterrent', back: 'A thing that discourages or is intended to discourage someone from doing something' },
            { id: '64', front: 'Diatribe', back: 'A forceful and bitter verbal attack against someone or something' },
            { id: '65', front: 'Dichotomy', back: 'A division or contrast between two things that are or are represented as being opposed or entirely different' },
            { id: '66', front: 'Didactic', back: 'Intended to teach, particularly in having moral instruction as an ulterior motive' },
            { id: '67', front: 'Diffident', back: 'Modest or shy because of a lack of self-confidence' },
            { id: '68', front: 'Dilatory', back: 'Slow to act; intended to cause delay' },
            { id: '69', front: 'Dilettante', back: 'A person who cultivates an area of interest without real commitment or knowledge' },
            { id: '70', front: 'Disparage', back: 'To regard or represent as being of little worth' },
            { id: '71', front: 'Disparate', back: 'Essentially different in kind; not allowing comparison' },
            { id: '72', front: 'Disseminate', back: 'To spread or disperse something, especially information, widely' },
            { id: '73', front: 'Dissolution', back: 'The action of formally ending or dismissing an assembly, partnership, or official body' },
            { id: '74', front: 'Dissonance', back: 'Lack of harmony among musical notes; disagreement or inconsistency' },
            { id: '75', front: 'Divergent', back: 'Tending to be different or develop in different directions' },
            { id: '76', front: 'Dogmatic', back: 'Inclined to lay down principles as incontrovertibly true' },
            { id: '77', front: 'Dormant', back: 'Having normal physical functions suspended or slowed down for a period of time' },
            { id: '78', front: 'Duplicity', back: 'Deceitfulness; double-dealing' },
            { id: '79', front: 'Ebullient', back: 'Cheerful and full of energy' },
            { id: '80', front: 'Eclectic', back: 'Deriving ideas, style, or taste from a broad and diverse range of sources' },
            { id: '81', front: 'Efficacy', back: 'The ability to produce a desired or intended result' },
            { id: '82', front: 'Effrontery', back: 'Insolent or impertinent behavior' },
            { id: '83', front: 'Egregious', back: 'Outstandingly bad; shocking' },
            { id: '84', front: 'Elaborate', back: 'Involving many carefully arranged parts or details; detailed and complicated' },
            { id: '85', front: 'Elucidate', back: 'To make something clear; explain' },
            { id: '86', front: 'Elusive', back: 'Difficult to find, catch, or achieve' },
            { id: '87', front: 'Embellish', back: 'To make something more attractive by the addition of decorative details or features' },
            { id: '88', front: 'Eminent', back: 'Famous and respected within a particular sphere or profession' },
            { id: '89', front: 'Empirical', back: 'Based on, concerned with, or verifiable by observation or experience rather than theory' },
            { id: '90', front: 'Emulate', back: 'To match or surpass a person or achievement, typically by imitation' },
            { id: '91', front: 'Endemic', back: 'Regularly found among particular people or in a certain area' },
            { id: '92', front: 'Enervate', back: 'To cause someone to feel drained of energy or vitality' },
            { id: '93', front: 'Engender', back: 'To cause or give rise to a feeling, situation, or condition' },
            { id: '94', front: 'Enigma', back: 'A person or thing that is mysterious, puzzling, or difficult to understand' },
            { id: '95', front: 'Enmity', back: 'The state or feeling of being actively opposed or hostile to someone or something' },
            { id: '96', front: 'Enumerate', back: 'To mention a number of things one by one' },
            { id: '97', front: 'Ephemeral', back: 'Lasting for a very short time' },
            { id: '98', front: 'Epitome', back: 'A person or thing that is a perfect example of a particular quality or type' },
            { id: '99', front: 'Equivocal', back: 'Open to more than one interpretation; ambiguous' },
            { id: '100', front: 'Erudite', back: 'Having or showing great knowledge or learning' },
            { id: '101', front: 'Esoteric', back: 'Intended for or likely to be understood by only a small number of people with specialized knowledge' },
            { id: '102', front: 'Eulogy', back: 'A speech or piece of writing that praises someone highly, typically someone who has just died' },
            { id: '103', front: 'Euphemism', back: 'A mild or indirect word or expression substituted for one considered to be too harsh or blunt' },
            { id: '104', front: 'Euphoria', back: 'A feeling or state of intense excitement and happiness' },
            { id: '105', front: 'Evanescent', back: 'Soon passing out of sight, memory, or existence; quickly fading or disappearing' },
            { id: '106', front: 'Exacerbate', back: 'To make a problem, bad situation, or negative feeling worse' },
            { id: '107', front: 'Exculpate', back: 'To show or declare that someone is not guilty of wrongdoing' },
            { id: '108', front: 'Exemplary', back: 'Serving as a desirable model; representing the best of its kind' },
            { id: '109', front: 'Exhaustive', back: 'Including or considering all elements or aspects; fully comprehensive' },
            { id: '110', front: 'Exonerate', back: 'To absolve someone from blame for a fault or wrongdoing' },
            { id: '111', front: 'Expedient', back: 'Convenient and practical, although possibly improper or immoral' },
            { id: '112', front: 'Expedite', back: 'To make an action or process happen sooner or be accomplished more quickly' },
            { id: '113', front: 'Explicit', back: 'Stated clearly and in detail, leaving no room for confusion or doubt' },
            { id: '114', front: 'Extol', back: 'To praise enthusiastically' },
            { id: '115', front: 'Extraneous', back: 'Irrelevant or unrelated to the subject being dealt with' },
            { id: '116', front: 'Extrapolate', back: 'To extend the application of a method or conclusion to an unknown situation by assuming that existing trends will continue' },
            { id: '117', front: 'Facetious', back: 'Treating serious issues with deliberately inappropriate humor; flippant' },
            { id: '118', front: 'Fallacious', back: 'Based on a mistaken belief' },
            { id: '119', front: 'Fastidious', back: 'Very attentive to and concerned about accuracy and detail' },
            { id: '120', front: 'Fatuous', back: 'Silly and pointless' },
            { id: '121', front: 'Fecund', back: 'Producing or capable of producing an abundance of offspring or new growth; fertile' },
            { id: '122', front: 'Felicitous', back: 'Well chosen or suited to the circumstances' },
            { id: '123', front: 'Ferocity', back: 'The state or quality of being ferocious; extreme fierceness' },
            { id: '124', front: 'Fervent', back: 'Having or displaying a passionate intensity' },
            { id: '125', front: 'Fetid', back: 'Smelling extremely unpleasant' },
            { id: '126', front: 'Fidelity', back: 'Faithfulness to a person, cause, or belief, demonstrated by continuing loyalty and support' },
            { id: '127', front: 'Filibuster', back: 'An action such as a prolonged speech that obstructs progress in a legislative assembly' },
            { id: '128', front: 'Florid', back: 'Having a red or flushed complexion; elaborately ornate' },
            { id: '129', front: 'Foment', back: 'To instigate or stir up an undesirable or violent sentiment or course of action' },
            { id: '130', front: 'Forbearance', back: 'Patient self-control; restraint and tolerance' },
            { id: '131', front: 'Fortuitous', back: 'Happening by accident or chance rather than design' },
            { id: '132', front: 'Fractious', back: 'Irritable and quarrelsome' },
            { id: '133', front: 'Frivolous', back: 'Not having any serious purpose or value' },
            { id: '134', front: 'Frugal', back: 'Sparing or economical with regard to money or food' },
            { id: '135', front: 'Furtive', back: 'Attempting to avoid notice or attention, typically because of guilt or a belief that discovery would lead to trouble' },
            { id: '136', front: 'Garrulous', back: 'Excessively talkative, especially on trivial matters' },
            { id: '137', front: 'Glib', back: 'Fluent and voluble but insincere and shallow' },
            { id: '138', front: 'Gregarious', back: 'Fond of the company of others; sociable' },
            { id: '139', front: 'Guile', back: 'Sly or cunning intelligence' },
            { id: '140', front: 'Gullible', back: 'Easily persuaded to believe something; credulous' },
            { id: '141', front: 'Hackneyed', back: 'Lacking significance through having been overused; unoriginal and trite' },
            { id: '142', front: 'Haphazard', back: 'Lacking any obvious principle of organization' },
            { id: '143', front: 'Harangue', back: 'A lengthy and aggressive speech' },
            { id: '144', front: 'Harbinger', back: 'A person or thing that announces or signals the approach of another' },
            { id: '145', front: 'Hedonist', back: 'A person who believes that the pursuit of pleasure is the most important thing in life' },
            { id: '146', front: 'Hegemony', back: 'Leadership or dominance, especially by one country or social group over others' },
            { id: '147', front: 'Heresy', back: 'Belief or opinion contrary to orthodox religious doctrine' },
            { id: '148', front: 'Hiatus', back: 'A pause or gap in a sequence, series, or process' },
            { id: '149', front: 'Hierarchy', back: 'A system in which members of an organization or society are ranked according to relative status or authority' },
            { id: '150', front: 'Hinder', back: 'To create difficulties for someone or something, resulting in delay or obstruction' },
            { id: '151', front: 'Histrionic', back: 'Overly theatrical or melodramatic in character or style' },
            { id: '152', front: 'Homogeneous', back: 'Of the same kind; alike' },
            { id: '153', front: 'Hyperbole', back: 'Exaggerated statements or claims not meant to be taken literally' },
            { id: '154', front: 'Hypothetical', back: 'Supposed but not necessarily real or true' },
            { id: '155', front: 'Iconoclast', back: 'A person who attacks cherished beliefs or institutions' },
            { id: '156', front: 'Idiosyncrasy', back: 'A mode of behavior or way of thought peculiar to an individual' },
            { id: '157', front: 'Idolatry', back: 'The worship of idols; excessive or blind adoration, reverence, or devotion' },
            { id: '158', front: 'Ignominious', back: 'Deserving or causing public disgrace or shame' },
            { id: '159', front: 'Illusory', back: 'Based on illusion; not real' },
            { id: '160', front: 'Immutable', back: 'Unchanging over time or unable to be changed' },
            { id: '161', front: 'Impartial', back: 'Treating all rivals or disputants equally; fair and just' },
            { id: '162', front: 'Impassive', back: 'Not feeling or showing emotion' },
            { id: '163', front: 'Impeccable', back: 'In accordance with the highest standards; faultless' },
            { id: '164', front: 'Impede', back: 'To delay or prevent someone or something by obstructing them; hinder' },
            { id: '165', front: 'Imperative', back: 'Of vital importance; crucial' },
            { id: '166', front: 'Imperious', back: 'Assuming power or authority without justification; arrogant and domineering' },
            { id: '167', front: 'Impertinent', back: 'Not showing proper respect; rude' },
            { id: '168', front: 'Impervious', back: 'Not allowing fluid to pass through; unable to be affected by' },
            { id: '169', front: 'Impetuous', back: 'Acting or done quickly and without thought or care' },
            { id: '170', front: 'Implacable', back: 'Unable to be appeased or pacified' },
            { id: '171', front: 'Implicit', back: 'Implied though not plainly expressed' },
            { id: '172', front: 'Implore', back: 'To beg someone earnestly or desperately to do something' },
            { id: '173', front: 'Impudent', back: 'Not showing due respect for another person; impertinent' },
            { id: '174', front: 'Inadvertent', back: 'Not resulting from or achieved through deliberate planning' },
            { id: '175', front: 'Inane', back: 'Lacking sense, significance, or ideas; silly' },
            { id: '176', front: 'Inchoate', back: 'Just begun and so not fully formed or developed; rudimentary' },
            { id: '177', front: 'Incongruous', back: 'Not in harmony or keeping with the surroundings or other aspects of something' },
            { id: '178', front: 'Incorrigible', back: 'Not able to be corrected, improved, or reformed' },
            { id: '179', front: 'Indefatigable', back: 'Persisting tirelessly; never giving up' },
            { id: '180', front: 'Indigenous', back: 'Originating or occurring naturally in a particular place; native' },
            { id: '181', front: 'Indigent', back: 'Poor; needy' },
            { id: '182', front: 'Indignant', back: 'Feeling or showing anger or annoyance at what is perceived as unfair treatment' },
            { id: '183', front: 'Indiscriminate', back: 'Done at random or without careful judgment' },
            { id: '184', front: 'Indolent', back: 'Wanting to avoid activity or exertion; lazy' },
            { id: '185', front: 'Ineffable', back: 'Too great or extreme to be expressed or described in words' },
            { id: '186', front: 'Inept', back: 'Having or showing no skill; clumsy' },
            { id: '187', front: 'Inexorable', back: 'Impossible to stop or prevent' },
            { id: '188', front: 'Inexplicable', back: 'Unable to be explained or accounted for' },
            { id: '189', front: 'Infallible', back: 'Incapable of making mistakes or being wrong' },
            { id: '190', front: 'Infamous', back: 'Well known for some bad quality or deed' },
            { id: '191', front: 'Infer', back: 'To deduce or conclude information from evidence and reasoning rather than from explicit statements' },
            { id: '192', front: 'Ingenuous', back: 'Innocent and unsuspecting' },
            { id: '193', front: 'Inherent', back: 'Existing in something as a permanent, essential, or characteristic attribute' },
            { id: '194', front: 'Inimical', back: 'Tending to obstruct or harm; unfriendly' },
            { id: '195', front: 'Innocuous', back: 'Not harmful or offensive' },
            { id: '196', front: 'Innovative', back: 'Featuring new methods; advanced and original' },
            { id: '197', front: 'Inscrutable', back: 'Impossible to understand or interpret' },
            { id: '198', front: 'Insidious', back: 'Proceeding in a gradual, subtle way but with harmful effects' },
            { id: '199', front: 'Insipid', back: 'Lacking flavor; weak or tasteless' },
            { id: '200', front: 'Insular', back: 'Ignorant of or uninterested in cultures, ideas, or peoples outside one\'s own experience' },
            { id: '201', front: 'Intangible', back: 'Unable to be touched or grasped; not having physical presence' },
            { id: '202', front: 'Integral', back: 'Necessary to make a whole complete; essential' },
            { id: '203', front: 'Intelligible', back: 'Able to be understood; comprehensible' },
            { id: '204', front: 'Intemperate', back: 'Having or showing a lack of self-control; excessive' },
            { id: '205', front: 'Interminable', back: 'Endless or apparently endless; extremely long and tedious' },
            { id: '206', front: 'Intractable', back: 'Hard to control or deal with; stubborn' },
            { id: '207', front: 'Intransigent', back: 'Unwilling or refusing to change one\'s views or to agree about something' },
            { id: '208', front: 'Intrepid', back: 'Fearless; adventurous' },
            { id: '209', front: 'Intricate', back: 'Very complicated or detailed' },
            { id: '210', front: 'Intrinsic', back: 'Belonging naturally; essential' },
            { id: '211', front: 'Introspective', back: 'Characterized by examination of one\'s own thoughts and feelings' },
            { id: '212', front: 'Inundate', back: 'To overwhelm someone with things or people to be dealt with' },
            { id: '213', front: 'Invective', back: 'Insulting, abusive, or highly critical language' },
            { id: '214', front: 'Inveterate', back: 'Having a particular habit, activity, or interest that is long-established and unlikely to change' },
            { id: '215', front: 'Invigorate', back: 'To give strength or energy to' },
            { id: '216', front: 'Inviolable', back: 'Never to be broken, infringed, or dishonored' },
            { id: '217', front: 'Ironic', back: 'Using or characterized by irony' },
            { id: '218', front: 'Irrefutable', back: 'Impossible to deny or disprove' },
            { id: '219', front: 'Irreverent', back: 'Showing a lack of respect for people or things that are generally taken seriously' },
            { id: '220', front: 'Jaded', back: 'Tired, bored, or lacking enthusiasm, typically after having had too much of something' },
            { id: '221', front: 'Jargon', back: 'Special words or expressions used by a profession or group that are difficult for others to understand' },
            { id: '222', front: 'Jocular', back: 'Fond of or characterized by joking; humorous or playful' },
            { id: '223', front: 'Jubilant', back: 'Feeling or expressing great happiness and triumph' },
            { id: '224', front: 'Judicious', back: 'Having, showing, or done with good judgment or sense' },
            { id: '225', front: 'Juxtapose', back: 'To place or deal with close together for contrasting effect' },
            { id: '226', front: 'Keen', back: 'Having or showing eagerness or enthusiasm' },
            { id: '227', front: 'Knell', back: 'The sound of a bell, especially one rung solemnly for a death or funeral' },
            { id: '228', front: 'Laconic', back: 'Using very few words; brief and to the point' },
            { id: '229', front: 'Lament', back: 'To express sorrow, regret, or unhappiness about something' },
            { id: '230', front: 'Lampoon', back: 'To publicly criticize someone or something by using ridicule, irony, or sarcasm' },
            { id: '231', front: 'Languid', back: 'Displaying or having a disinclination for physical exertion or effort; slow and relaxed' },
            { id: '232', front: 'Languish', back: 'To grow weak or feeble; to suffer from being forced to remain in an unpleasant place or situation' },
            { id: '233', front: 'Largesse', back: 'Generosity in bestowing money or gifts upon others' },
            { id: '234', front: 'Latent', back: 'Existing but not yet developed or manifest; hidden or concealed' },
            { id: '235', front: 'Laudable', back: 'Deserving praise and commendation' },
            { id: '236', front: 'Laudatory', back: 'Expressing praise and commendation' },
            { id: '237', front: 'Lavish', back: 'Sumptuously rich, elaborate, or luxurious' },
            { id: '238', front: 'Lax', back: 'Not sufficiently strict, severe, or careful' },
            { id: '239', front: 'Lethargic', back: 'Affected by lethargy; sluggish and apathetic' },
            { id: '240', front: 'Levity', back: 'Humor or frivolity, especially the treatment of a serious matter with humor or in a manner lacking due respect' },
            { id: '241', front: 'Lexicon', back: 'The vocabulary of a person, language, or branch of knowledge' },
            { id: '242', front: 'Libertine', back: 'A person who behaves without moral principles or a sense of responsibility' },
            { id: '243', front: 'Licentious', back: 'Promiscuous and unprincipled in sexual matters' },
            { id: '244', front: 'Limpid', back: 'Clear and unclouded; completely calm and untroubled' },
            { id: '245', front: 'Lionize', back: 'To give a lot of public attention and approval to someone; treat as a celebrity' },
            { id: '246', front: 'Lithe', back: 'Thin, supple, and graceful' },
            { id: '247', front: 'Litigate', back: 'To take legal action against a person or institution' },
            { id: '248', front: 'Livid', back: 'Furiously angry' },
            { id: '249', front: 'Loathe', back: 'To feel intense dislike or disgust for' },
            { id: '250', front: 'Lofty', back: 'Of imposing height; elevated in character' },
            { id: '251', front: 'Loiter', back: 'To stand or wait around idly or without apparent purpose' },
            { id: '252', front: 'Loquacious', back: 'Tending to talk a great deal; talkative' },
            { id: '253', front: 'Lucid', back: 'Expressed clearly; easy to understand' },
            { id: '254', front: 'Ludicrous', back: 'So foolish, unreasonable, or out of place as to be amusing' },
            { id: '255', front: 'Lugubrious', back: 'Looking or sounding sad and dismal' },
            { id: '256', front: 'Luminous', back: 'Full of or shedding light; bright or shining' },
            { id: '257', front: 'Lurid', back: 'Very vivid in color, especially so as to create an unpleasantly harsh or unnatural effect' },
            { id: '258', front: 'Machination', back: 'A plot or scheme' },
            { id: '259', front: 'Magnanimous', back: 'Generous in forgiving an insult or injury; free from petty resentfulness' },
            { id: '260', front: 'Magnate', back: 'A wealthy and influential person, especially in business' },
            { id: '261', front: 'Maladroit', back: 'Ineffective or bungling; clumsy' },
            { id: '262', front: 'Malaise', back: 'A general feeling of discomfort, illness, or uneasiness whose exact cause is difficult to identify' },
            { id: '263', front: 'Malcontent', back: 'A person who is dissatisfied and rebellious' },
            { id: '264', front: 'Malefactor', back: 'A person who commits a crime or some other wrong' },
            { id: '265', front: 'Malevolent', back: 'Having or showing a wish to do evil to others' },
            { id: '266', front: 'Malfeasance', back: 'Wrongdoing, especially by a public official' },
            { id: '267', front: 'Malign', back: 'Evil in nature or effect; malevolent' },
            { id: '268', front: 'Malleable', back: 'Able to be hammered or pressed permanently out of shape without breaking or cracking' },
            { id: '269', front: 'Mandate', back: 'An official order or commission to do something' },
            { id: '270', front: 'Manifest', back: 'Clear or obvious to the eye or mind' },
            { id: '271', front: 'Manipulate', back: 'To handle or control in a skillful manner; to control or influence cleverly or unscrupulously' },
            { id: '272', front: 'Mannered', back: 'Having an artificial or stilted character' },
            { id: '273', front: 'Marred', back: 'Impaired the appearance of; disfigured' },
            { id: '274', front: 'Martial', back: 'Relating to fighting or war' },
            { id: '275', front: 'Martyr', back: 'A person who is killed because of their religious or other beliefs' },
            { id: '276', front: 'Masquerade', back: 'A false show or pretense' },
            { id: '277', front: 'Maudlin', back: 'Self-pityingly or tearfully sentimental, often through drunkenness' },
            { id: '278', front: 'Maverick', back: 'An independent-minded person who does not go along with a group or party' },
            { id: '279', front: 'Meager', back: 'Lacking in quantity or quality' },
            { id: '280', front: 'Mediate', back: 'To intervene between people in a dispute in order to bring about an agreement' },
            { id: '281', front: 'Mediocre', back: 'Of only average quality; not very good' },
            { id: '282', front: 'Melancholy', back: 'A feeling of pensive sadness, typically with no obvious cause' },
            { id: '283', front: 'Melodramatic', back: 'Characterized by exaggerated or emotional behavior' },
            { id: '284', front: 'Menial', back: 'Not requiring much skill and lacking prestige' },
            { id: '285', front: 'Mentor', back: 'An experienced and trusted adviser' },
            { id: '286', front: 'Mercurial', back: 'Subject to sudden or unpredictable changes of mood or mind' },
            { id: '287', front: 'Meritorious', back: 'Deserving reward or praise' },
            { id: '288', front: 'Metamorphosis', back: 'A change of the form or nature of a thing or person into a completely different one' },
            { id: '289', front: 'Meticulous', back: 'Showing great attention to detail; very careful and precise' },
            { id: '290', front: 'Mettle', back: 'A person\'s ability to cope well with difficulties; spirit and resilience' },
            { id: '291', front: 'Miasma', back: 'An unpleasant or unhealthy smell or vapor' },
            { id: '292', front: 'Microcosm', back: 'A community, place, or situation regarded as encapsulating in miniature the characteristics of something much larger' },
            { id: '293', front: 'Militant', back: 'Favoring confrontational or violent methods in support of a political or social cause' },
            { id: '294', front: 'Mimic', back: 'To imitate someone or something, typically in order to entertain or ridicule' },
            { id: '295', front: 'Minimal', back: 'Of a minimum amount, quantity, or degree; negligible' },
            { id: '296', front: 'Minuscule', back: 'Extremely small; tiny' },
            { id: '297', front: 'Mirage', back: 'An optical illusion caused by atmospheric conditions' },
            { id: '298', front: 'Misanthrope', back: 'A person who dislikes humankind and avoids human society' },
            { id: '299', front: 'Misconstrue', back: 'To interpret something wrongly' },
            { id: '300', front: 'Miserly', back: 'Of or characteristic of a miser; mean' },
            { id: '301', front: 'Mitigate', back: 'To make less severe, serious, or painful' },
            { id: '302', front: 'Modicum', back: 'A small quantity of a particular thing, especially something considered desirable or valuable' },
            { id: '303', front: 'Modulate', back: 'To exert a modifying or controlling influence on' },
            { id: '304', front: 'Mollify', back: 'To appease the anger or anxiety of someone' },
            { id: '305', front: 'Momentous', back: 'Of great importance or significance, especially in having a bearing on future events' },
            { id: '306', front: 'Monolithic', back: 'Large, powerful, and intractably indivisible and uniform' },
            { id: '307', front: 'Monotonous', back: 'Dull, tedious, and repetitious; lacking in variety and interest' },
            { id: '308', front: 'Morose', back: 'Sullen and ill-tempered' },
            { id: '309', front: 'Mundane', back: 'Lacking interest or excitement; dull' },
            { id: '310', front: 'Munificent', back: 'Larger or more generous than is usual or necessary' },
            { id: '311', front: 'Myriad', back: 'A countless or extremely great number' },
            { id: '312', front: 'Nadir', back: 'The lowest point in the fortunes of a person or organization' },
            { id: '313', front: 'Naive', back: 'Showing a lack of experience, wisdom, or judgment' },
            { id: '314', front: 'Nascent', back: 'Just coming into existence and beginning to display signs of future potential' },
            { id: '315', front: 'Nebulous', back: 'In the form of a cloud or haze; hazy; vague or ill-defined' },
            { id: '316', front: 'Nefarious', back: 'Wicked or criminal' },
            { id: '317', front: 'Negate', back: 'To nullify; make ineffective' },
            { id: '318', front: 'Negligible', back: 'So small or unimportant as to be not worth considering; insignificant' },
            { id: '319', front: 'Nemesis', back: 'The inescapable agent of someone\'s or something\'s downfall' },
            { id: '320', front: 'Neologism', back: 'A newly coined word or expression' },
            { id: '321', front: 'Neophyte', back: 'A person who is new to a subject, skill, or belief' },
            { id: '322', front: 'Nepotism', back: 'The practice among those with power or influence of favoring relatives or friends' },
            { id: '323', front: 'Nettle', back: 'To irritate or annoy someone' },
            { id: '324', front: 'Nexus', back: 'A connection or series of connections linking two or more things' },
            { id: '325', front: 'Nihilism', back: 'The rejection of all religious and moral principles, often in the belief that life is meaningless' },
            { id: '326', front: 'Noble', back: 'Having or showing fine personal qualities or high moral principles' },
            { id: '327', front: 'Nocturnal', back: 'Done, occurring, or active at night' },
            { id: '328', front: 'Noisome', back: 'Having an extremely offensive smell' },
            { id: '329', front: 'Nominal', back: 'Existing in name only; very small or far below the real value or cost' },
            { id: '330', front: 'Nonchalant', back: 'Feeling or appearing casually calm and relaxed; not displaying anxiety, interest, or enthusiasm' },
            { id: '331', front: 'Nonplussed', back: 'Surprised and confused so much that one is unsure how to react' },
            { id: '332', front: 'Nostalgia', back: 'A sentimental longing or wistful affection for a period in the past' },
            { id: '333', front: 'Notorious', back: 'Famous or well known, typically for some bad quality or deed' },
            { id: '334', front: 'Novel', back: 'New or unusual in an interesting way' },
            { id: '335', front: 'Novice', back: 'A person new to or inexperienced in a field or situation' },
            { id: '336', front: 'Noxious', back: 'Harmful, poisonous, or very unpleasant' },
            { id: '337', front: 'Nuance', back: 'A subtle difference in or shade of meaning, expression, or sound' },
            { id: '338', front: 'Nullify', back: 'To make legally null and void; invalidate' },
            { id: '339', front: 'Nurture', back: 'To care for and encourage the growth or development of' },
            { id: '340', front: 'Obfuscate', back: 'To make something obscure, unclear, or unintelligible' },
            { id: '341', front: 'Objective', back: 'Not influenced by personal feelings or opinions in considering and representing facts' },
            { id: '342', front: 'Oblique', back: 'Not expressed or done in a direct way; indirect' },
            { id: '343', front: 'Obliterate', back: 'To destroy utterly; wipe out' },
            { id: '344', front: 'Oblivion', back: 'The state of being unaware or unconscious of what is happening' },
            { id: '345', front: 'Oblivious', back: 'Not aware of or not concerned about what is happening around one' },
            { id: '346', front: 'Obscure', back: 'Not discovered or known about; uncertain' },
            { id: '347', front: 'Obsequious', back: 'Obedient or attentive to an excessive or servile degree' },
            { id: '348', front: 'Obsolescent', back: 'Becoming obsolete; going out of use or date' },
            { id: '349', front: 'Obstinate', back: 'Stubbornly refusing to change one\'s opinion or chosen course of action' },
            { id: '350', front: 'Obstreperous', back: 'Noisy and difficult to control' },
            { id: '351', front: 'Obtain', back: 'To get, acquire, or secure something' },
            { id: '352', front: 'Obtrusive', back: 'Noticeable or prominent in an unwelcome or intrusive way' },
            { id: '353', front: 'Obtuse', back: 'Annoyingly insensitive or slow to understand' },
            { id: '354', front: 'Obviate', back: 'To remove a need or difficulty' },
            { id: '355', front: 'Occult', back: 'Mystical, supernatural, or magical powers, practices, or phenomena' },
            { id: '356', front: 'Odious', back: 'Extremely unpleasant; repulsive' },
            { id: '357', front: 'Officious', back: 'Assertive of authority in an annoyingly domineering way' },
            { id: '358', front: 'Ominous', back: 'Giving the impression that something bad or unpleasant is going to happen' },
            { id: '359', front: 'Omnipotent', back: 'Having unlimited power; able to do anything' },
            { id: '360', front: 'Omniscient', back: 'Knowing everything' },
            { id: '361', front: 'Onerous', back: 'Involving a great deal of effort, trouble, or difficulty' },
            { id: '362', front: 'Onus', back: 'Something that is one\'s duty or responsibility' },
            { id: '363', front: 'Opulent', back: 'Ostentatiously rich and luxurious or lavish' },
            { id: '364', front: 'Orator', back: 'A public speaker, especially one who is eloquent or skilled' },
            { id: '365', front: 'Ornate', back: 'Elaborately or highly decorated' },
            { id: '366', front: 'Orthodox', back: 'Conforming to what is generally or traditionally accepted as right or true' },
            { id: '367', front: 'Oscillate', back: 'To move or swing back and forth at a regular speed' },
            { id: '368', front: 'Ostensible', back: 'Stated or appearing to be true, but not necessarily so' },
            { id: '369', front: 'Ostentatious', back: 'Designed to impress or attract notice; characterized by vulgar or pretentious display' },
            { id: '370', front: 'Ostracize', back: 'To exclude someone from a society or group' },
            { id: '371', front: 'Overt', back: 'Done or shown openly; plainly or readily apparent' },
            { id: '372', front: 'Overwrought', back: 'In a state of nervous excitement or anxiety' },
            { id: '373', front: 'Pacify', back: 'To quell the anger, agitation, or excitement of' },
            { id: '374', front: 'Paean', back: 'A song of praise or triumph' },
            { id: '375', front: 'Palatable', back: 'Pleasant to taste; acceptable or agreeable' },
            { id: '376', front: 'Palliate', back: 'To make a disease or its symptoms less severe or unpleasant without removing the cause' },
            { id: '377', front: 'Pallid', back: 'Pale, typically because of poor health' },
            { id: '378', front: 'Palpable', back: 'Able to be touched or felt; so intense as to be almost touched or felt' },
            { id: '379', front: 'Panacea', back: 'A solution or remedy for all difficulties or diseases' },
            { id: '380', front: 'Panache', back: 'Flamboyant confidence of style or manner' },
            { id: '381', front: 'Paradigm', back: 'A typical example or pattern of something; a model' },
            { id: '382', front: 'Paradox', back: 'A statement that contradicts itself and yet might be true' },
            { id: '383', front: 'Paragon', back: 'A person or thing regarded as a perfect example of a particular quality' },
            { id: '384', front: 'Paramount', back: 'More important than anything else; supreme' },
            { id: '385', front: 'Pariah', back: 'An outcast' },
            { id: '386', front: 'Parity', back: 'The state or condition of being equal, especially regarding status or pay' },
            { id: '387', front: 'Parochial', back: 'Having a limited or narrow outlook or scope' },
            { id: '388', front: 'Parody', back: 'An imitation of the style of a particular writer, artist, or genre with deliberate exaggeration for comic effect' },
            { id: '389', front: 'Parsimonious', back: 'Unwilling to spend money or use resources; stingy or frugal' },
            { id: '390', front: 'Partisan', back: 'A strong supporter of a party, cause, or person' },
            { id: '391', front: 'Patent', back: 'Easily recognizable; obvious' },
            { id: '392', front: 'Pathos', back: 'A quality that evokes pity or sadness' },
            { id: '393', front: 'Patronize', back: 'To treat condescendingly; to be a customer of' },
            { id: '394', front: 'Paucity', back: 'The presence of something in only small or insufficient quantities or amounts; scarcity' },
            { id: '395', front: 'Peccadillo', back: 'A small, relatively unimportant offense or sin' },
            { id: '396', front: 'Pedantic', back: 'Overly concerned with minute details or formalisms, especially in teaching' },
            { id: '397', front: 'Pedestrian', back: 'Lacking inspiration or excitement; dull' },
            { id: '398', front: 'Pejorative', back: 'Expressing contempt or disapproval' },
            { id: '399', front: 'Pellucid', back: 'Translucently clear; easily understood' },
            { id: '400', front: 'Penchant', back: 'A strong or habitual liking for something or tendency to do something' }
        ];
    }

    setupEventListeners() {
        // Add card button
        document.getElementById('addCardBtn').addEventListener('click', () => {
            this.openModal();
        });

        // Reload default words button
        document.getElementById('reloadDefaultsBtn').addEventListener('click', () => {
            this.reloadDefaultWords();
        });

        // Study mode button
        document.getElementById('studyModeBtn').addEventListener('click', () => {
            this.enterStudyMode();
        });

        // Exit study mode
        document.getElementById('exitStudyBtn').addEventListener('click', () => {
            this.exitStudyMode();
        });

        // What You Know mode button
        document.getElementById('whatYouKnowBtn').addEventListener('click', () => {
            this.enterWhatYouKnowMode();
        });

        // Exit What You Know mode
        document.getElementById('exitWhatYouKnowBtn').addEventListener('click', () => {
            this.exitWhatYouKnowMode();
        });

        // Test mode button (new placeholder)
        document.getElementById('testModeBtn').addEventListener('click', () => {
            this.enterTestMode();
        });

        // Exit test mode (new placeholder)
        document.getElementById('exitTestBtn').addEventListener('click', () => {
            this.exitTestMode();
        });

        // Show test mode results
        document.getElementById('showTestResultsBtn').addEventListener('click', () => {
            this.showTestModeResults();
        });

        // Test mode actions
        document.getElementById('knowBtn').addEventListener('click', () => {
            this.markAsKnown();
        });

        document.getElementById('dontKnowBtn').addEventListener('click', () => {
            this.markAsUnknown();
        });

        document.getElementById('testPrevBtn').addEventListener('click', () => {
            this.testPreviousCard();
        });

        document.getElementById('testNextBtn').addEventListener('click', () => {
            this.testNextCard();
        });

        document.getElementById('showResultsBtn').addEventListener('click', () => {
            this.showTestResults();
        });

        // Close results modal
        document.getElementById('closeResultsBtn').addEventListener('click', () => {
            this.closeResultsModal();
        });

        document.getElementById('resultsModal').addEventListener('click', (e) => {
            if (e.target.id === 'resultsModal') {
                this.closeResultsModal();
            }
        });

        // Study navigation
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousCard();
        });

        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextCard();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (this.studyMode) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.previousCard();
                } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.nextCard();
                } else if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    this.flipStudyCard();
                } else if (e.key === 'Escape') {
                    this.exitStudyMode();
                }
            } else if (this.whatYouKnowMode) {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.testPreviousCard();
                } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.testNextCard();
                } else if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    this.markAsKnown();
                } else if (e.key === '1') {
                    e.preventDefault();
                    this.markAsKnown();
                } else if (e.key === '2') {
                    e.preventDefault();
                    this.markAsUnknown();
                } else if (e.key === 'Escape') {
                    this.exitWhatYouKnowMode();
                }
            }
        });

        // Modal close buttons
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closeModal();
        });

        // Click outside modal to close
        document.getElementById('modal').addEventListener('click', (e) => {
            if (e.target.id === 'modal') {
                this.closeModal();
            }
        });

        // Form submission
        document.getElementById('cardForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCard();
        });
    }

    enterStudyMode() {
        if (this.cards.length === 0) {
            alert('No cards to study! Add some cards first.');
            return;
        }

        this.studyMode = true;
        this.whatYouKnowMode = false;
        this.testMode = false;
        this.studyHistory = [];
        this.currentStudyIndex = 0;
        document.getElementById('browseView').classList.add('hidden');
        document.getElementById('studyView').classList.remove('hidden');
        document.getElementById('whatYouKnowView').classList.add('hidden');
        document.getElementById('testView').classList.add('hidden');
        // Start with a random weighted card
        this.currentStudyCard = this.getRandomWeightedCard();
        this.studyHistory.push(this.currentStudyCard);
        this.renderStudyCard();
    }

    getRandomWeightedCard() {
        // Build weighted array for random selection
        // Unknown words: weight 4, Known words: weight 1, Untested: weight 2
        const weightedCards = [];
        
        this.cards.forEach(card => {
            const result = this.testResults[card.id];
            let weight;
            
            if (result === 'unknown') {
                weight = 4; // Unknown words appear 4x more often
            } else if (result === 'known') {
                weight = 1; // Known words appear less often
            } else {
                weight = 2; // Untested words appear at medium frequency
            }
            
            // Add the card to the weighted array 'weight' number of times
            for (let i = 0; i < weight; i++) {
                weightedCards.push(card);
            }
        });
        
        // Randomly select from weighted array
        const randomIndex = Math.floor(Math.random() * weightedCards.length);
        return weightedCards[randomIndex];
    }

    exitStudyMode() {
        this.studyMode = false;
        document.getElementById('browseView').classList.remove('hidden');
        document.getElementById('studyView').classList.add('hidden');
    }

    enterWhatYouKnowMode() {
        if (this.cards.length === 0) {
            alert('No cards to test! Add some cards first.');
            return;
        }

        this.whatYouKnowMode = true;
        this.studyMode = false;
        this.testMode = false;
        this.currentTestIndex = 0;
        document.getElementById('browseView').classList.add('hidden');
        document.getElementById('studyView').classList.add('hidden');
        document.getElementById('whatYouKnowView').classList.remove('hidden');
        document.getElementById('testView').classList.add('hidden');
        this.renderTestCard();
        this.updateTestStats();
    }

    exitWhatYouKnowMode() {
        this.whatYouKnowMode = false;
        document.getElementById('browseView').classList.remove('hidden');
        document.getElementById('whatYouKnowView').classList.add('hidden');
    }

    enterTestMode() {
        if (this.cards.length === 0) {
            alert('No cards to test! Add some cards first.');
            return;
        }

        this.testMode = true;
        this.studyMode = false;
        this.whatYouKnowMode = false;
        this.generateTestQuestions();
        this.currentTestQuestionIndex = 0;
        this.testModeScore = { correct: 0, incorrect: 0, total: this.testModeQuestions.length };
        this.testModeAnswers = [];
        document.getElementById('browseView').classList.add('hidden');
        document.getElementById('studyView').classList.add('hidden');
        document.getElementById('whatYouKnowView').classList.add('hidden');
        document.getElementById('testView').classList.remove('hidden');
        this.renderTestQuestion();
        this.updateTestModeStats();
    }

    exitTestMode() {
        if (this.testModeAnswers.length > 0 && !confirm('Are you sure you want to exit? Your progress will be lost.')) {
            return;
        }
        this.testMode = false;
        document.getElementById('browseView').classList.remove('hidden');
        document.getElementById('testView').classList.add('hidden');
    }

    generateTestQuestions() {
        // Generate 20 random questions from available cards
        const availableCards = [...this.cards];
        const questionCount = Math.min(20, availableCards.length);
        this.testModeQuestions = [];
        
        // Shuffle cards
        for (let i = availableCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [availableCards[i], availableCards[j]] = [availableCards[j], availableCards[i]];
        }
        
        // Create questions
        for (let i = 0; i < questionCount; i++) {
            const correctCard = availableCards[i];
            const question = this.createTestQuestion(correctCard, availableCards);
            this.testModeQuestions.push(question);
        }
    }

    createTestQuestion(correctCard, allCards) {
        // Create a sentence template for the word
        const sentenceTemplate = this.generateSentence();
        // Insert the word into the sentence (we'll show blank in the question)
        const sentenceWithWord = sentenceTemplate.replace('_____', correctCard.front);
        
        // Get 3 random wrong answers (distractors)
        const wrongAnswers = [];
        const usedIndices = new Set();
        const correctIndex = allCards.findIndex(c => c.id === correctCard.id);
        if (correctIndex !== -1) {
            usedIndices.add(correctIndex);
        }
        
        while (wrongAnswers.length < 3 && usedIndices.size < allCards.length) {
            const randomIndex = Math.floor(Math.random() * allCards.length);
            if (!usedIndices.has(randomIndex)) {
                usedIndices.add(randomIndex);
                wrongAnswers.push(allCards[randomIndex].front);
            }
        }
        
        // Combine and shuffle all options
        const allOptions = [correctCard.front, ...wrongAnswers];
        for (let i = allOptions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
        }
        
        return {
            sentence: sentenceTemplate, // Keep template with blank for display
            sentenceWithWord: sentenceWithWord, // Full sentence for results
            correctAnswer: correctCard.front,
            options: allOptions,
            definition: correctCard.back
        };
    }

    generateSentence() {
        // Generate sentence templates - these will be filled with the word
        const templates = [
            `The student's _____ approach to studying helped them achieve excellent grades.`,
            `Her _____ behavior surprised everyone who knew her reserved nature.`,
            `The committee's decision was _____, leaving many questions unanswered.`,
            `His _____ response to the crisis demonstrated true leadership.`,
            `The author's _____ writing style captivated readers worldwide.`,
            `Despite the challenges, she remained _____ in her pursuit of excellence.`,
            `The politician's _____ speech failed to convince the skeptical audience.`,
            `Their _____ relationship had been strained for years.`,
            `The scientist's _____ research opened new doors in the field.`,
            `His _____ attitude made it difficult for others to work with him.`,
            `The company's _____ policies led to increased employee satisfaction.`,
            `She showed _____ determination in overcoming every obstacle.`,
            `The teacher's _____ explanation helped students understand the complex topic.`,
            `His _____ nature made him popular among his peers.`,
            `The team's _____ performance exceeded all expectations.`,
            `The manager's _____ decision surprised the entire team.`,
            `Her _____ personality made her a natural leader.`,
            `The artist's _____ work received critical acclaim.`,
            `His _____ comments offended many in the audience.`,
            `The company showed _____ growth over the past year.`
        ];
        
        // Return a random template (the blank will be replaced with the word in the question)
        return templates[Math.floor(Math.random() * templates.length)];
    }

    renderTestQuestion() {
        const container = document.getElementById('testQuestionContainer');
        const progressText = document.getElementById('testModeProgressText');
        
        if (this.currentTestQuestionIndex >= this.testModeQuestions.length) {
            // Test complete
            this.showTestModeResults();
            return;
        }
        
        const question = this.testModeQuestions[this.currentTestQuestionIndex];
        progressText.textContent = `Question ${this.currentTestQuestionIndex + 1} / ${this.testModeQuestions.length}`;
        
        // Check if already answered
        const userAnswer = this.testModeAnswers[this.currentTestQuestionIndex];
        const isCorrect = userAnswer === question.correctAnswer;
        
        let optionsHTML = '';
        question.options.forEach((option, index) => {
            let buttonClass = 'btn btn-option';
            let disabled = '';
            let feedback = '';
            
            if (userAnswer) {
                // Question already answered
                if (option === question.correctAnswer) {
                    buttonClass += ' btn-correct';
                    feedback = ' ✓ Correct';
                } else if (option === userAnswer && option !== question.correctAnswer) {
                    buttonClass += ' btn-incorrect';
                    feedback = ' ✗ Your Answer';
                }
                disabled = 'disabled';
            }
            
            optionsHTML += `
                <button class="${buttonClass}" data-option="${this.escapeHtml(option)}" ${disabled}>
                    ${String.fromCharCode(65 + index)}. ${this.escapeHtml(option)}${feedback}
                </button>
            `;
        });
        
        container.innerHTML = `
            <div class="test-question">
                <div class="test-sentence">
                    <p>${question.sentence.replace(question.correctAnswer, '<span class="blank">_____</span>')}</p>
                </div>
                <div class="test-options">
                    ${optionsHTML}
                </div>
                ${userAnswer ? `
                    <div class="test-feedback">
                        <p class="feedback-${isCorrect ? 'correct' : 'incorrect'}">
                            ${isCorrect ? '✓ Correct!' : '✗ Incorrect. The correct answer is: ' + question.correctAnswer}
                        </p>
                        <p class="feedback-definition">Definition: ${this.escapeHtml(question.definition)}</p>
                        <button class="btn btn-primary" id="nextQuestionBtn" style="margin-top: 15px;">Next Question</button>
                    </div>
                ` : ''}
            </div>
        `;
        
        // Add event listeners for option buttons
        if (!userAnswer) {
            container.querySelectorAll('.btn-option').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.selectAnswer(e.target.dataset.option);
                });
            });
        } else {
            const nextBtn = document.getElementById('nextQuestionBtn');
            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    this.nextTestQuestion();
                });
            }
        }
    }

    selectAnswer(selectedOption) {
        const question = this.testModeQuestions[this.currentTestQuestionIndex];
        const isCorrect = selectedOption === question.correctAnswer;
        
        this.testModeAnswers[this.currentTestQuestionIndex] = selectedOption;
        
        if (isCorrect) {
            this.testModeScore.correct++;
        } else {
            this.testModeScore.incorrect++;
        }
        
        this.updateTestModeStats();
        this.renderTestQuestion();
    }

    nextTestQuestion() {
        this.currentTestQuestionIndex++;
        if (this.currentTestQuestionIndex < this.testModeQuestions.length) {
            this.renderTestQuestion();
        } else {
            this.showTestModeResults();
        }
    }

    updateTestModeStats() {
        document.getElementById('correctCount').textContent = this.testModeScore.correct;
        document.getElementById('incorrectCount').textContent = this.testModeScore.incorrect;
    }

    showTestModeResults() {
        const total = this.testModeQuestions.length;
        const correct = this.testModeScore.correct;
        const incorrect = this.testModeScore.incorrect;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
        
        let resultsHTML = `
            <h2 style="color: #667eea; margin-bottom: 20px;">📊 Test Results</h2>
            <div style="text-align: center; margin: 20px 0; padding: 20px; background: #f5f5f5; border-radius: 8px;">
                <div style="font-size: 2.5rem; font-weight: bold; color: #667eea; margin-bottom: 10px;">
                    ${correct} / ${total}
                </div>
                <div style="font-size: 1.5rem; color: #666; margin-bottom: 10px;">${percentage}% Correct</div>
                <div style="color: #666;">Correct: ${correct} | Incorrect: ${incorrect}</div>
            </div>
        `;
        
        // Show incorrect answers for review
        const incorrectQuestions = [];
        this.testModeQuestions.forEach((q, index) => {
            if (this.testModeAnswers[index] !== q.correctAnswer) {
                incorrectQuestions.push({ question: q, userAnswer: this.testModeAnswers[index] });
            }
        });
        
        if (incorrectQuestions.length > 0) {
            resultsHTML += `
                <h3 style="color: #f44336; margin-top: 30px; margin-bottom: 15px;">📝 Questions to Review (${incorrectQuestions.length})</h3>
                <div style="max-height: 400px; overflow-y: auto;">
            `;
            incorrectQuestions.forEach((item, idx) => {
                resultsHTML += `
                    <div style="padding: 15px; margin: 10px 0; background: #ffebee; border-radius: 6px; border-left: 4px solid #f44336;">
                        <p style="margin-bottom: 8px;"><strong>Question ${idx + 1}:</strong> ${item.question.sentence}</p>
                        <p style="margin: 5px 0; color: #666; font-size: 0.9rem;"><em>Complete sentence: ${item.question.sentenceWithWord || item.question.sentence.replace('_____', item.question.correctAnswer)}</em></p>
                        <p style="margin: 5px 0;"><strong>Your answer:</strong> <span style="color: #f44336;">${this.escapeHtml(item.userAnswer)}</span></p>
                        <p style="margin: 5px 0;"><strong>Correct answer:</strong> <span style="color: #4caf50;">${this.escapeHtml(item.question.correctAnswer)}</span></p>
                        <p style="margin: 5px 0; color: #666; font-size: 0.9rem;"><strong>Definition:</strong> ${this.escapeHtml(item.question.definition)}</p>
                    </div>
                `;
            });
            resultsHTML += `</div>`;
        }
        
        resultsHTML += `
            <div style="text-align: center; margin-top: 30px;">
                <button class="btn btn-primary" id="restartTestBtn">Take Another Test</button>
                <button class="btn btn-secondary" id="exitTestFromResultsBtn">Exit Test Mode</button>
            </div>
        `;
        
        document.getElementById('testQuestionContainer').innerHTML = resultsHTML;
        
        // Add event listeners
        document.getElementById('restartTestBtn').addEventListener('click', () => {
            this.enterTestMode();
        });
        
        document.getElementById('exitTestFromResultsBtn').addEventListener('click', () => {
            this.exitTestMode();
        });
    }

    renderTestCard() {
        const container = document.getElementById('testCardContainer');
        const progressText = document.getElementById('testProgressText');
        
        if (this.cards.length === 0) {
            container.innerHTML = '<p>No cards to test!</p>';
            return;
        }

        const card = this.cards[this.currentTestIndex];
        const cardResult = this.testResults[card.id] || null;
        progressText.textContent = `${this.currentTestIndex + 1} / ${this.cards.length}`;

        const statusBadge = cardResult 
            ? `<div class="test-card-status ${cardResult}">${cardResult === 'known' ? '✓ Known' : '✗ Don\'t Know'}</div>`
            : '';

        container.innerHTML = `
            <div class="test-card">
                <div class="test-card-inner" id="testCardInner">
                    <div class="test-card-front">
                        ${statusBadge}
                        <div class="test-card-label">Word</div>
                        <div class="test-card-content">${this.escapeHtml(card.front)}</div>
                    </div>
                    <div class="test-card-back">
                        ${statusBadge}
                        <div class="test-card-label">Definition</div>
                        <div class="test-card-content">${this.escapeHtml(card.back)}</div>
                    </div>
                </div>
            </div>
            <div class="keyboard-hint">Click card to flip • Press 1 for "Know" • Press 2 for "Don't Know" • Arrow keys to navigate</div>
        `;

        // Add flip functionality
        const cardInner = document.getElementById('testCardInner');
        if (cardInner) {
            cardInner.addEventListener('click', () => {
                this.flipTestCard();
            });
        }

        // Update navigation buttons
        document.getElementById('testPrevBtn').disabled = this.currentTestIndex === 0;
        document.getElementById('testNextBtn').disabled = this.currentTestIndex === this.cards.length - 1;
    }

    flipTestCard() {
        const cardInner = document.getElementById('testCardInner');
        if (cardInner) {
            cardInner.classList.toggle('flipped');
        }
    }

    testPreviousCard() {
        if (this.currentTestIndex > 0) {
            this.currentTestIndex--;
            this.renderTestCard();
        }
    }

    testNextCard() {
        if (this.currentTestIndex < this.cards.length - 1) {
            this.currentTestIndex++;
            this.renderTestCard();
        }
    }

    markAsKnown() {
        const card = this.cards[this.currentTestIndex];
        this.testResults[card.id] = 'known';
        this.saveTestResults();
        this.updateTestStats();
        this.renderTestCard();
        
        // Auto-advance to next card
        if (this.currentTestIndex < this.cards.length - 1) {
            setTimeout(() => {
                this.currentTestIndex++;
                this.renderTestCard();
            }, 300);
        }
    }

    markAsUnknown() {
        const card = this.cards[this.currentTestIndex];
        this.testResults[card.id] = 'unknown';
        this.saveTestResults();
        this.updateTestStats();
        this.renderTestCard();
        
        // Auto-advance to next card
        if (this.currentTestIndex < this.cards.length - 1) {
            setTimeout(() => {
                this.currentTestIndex++;
                this.renderTestCard();
            }, 300);
        }
    }

    updateTestStats() {
        const knownCount = Object.values(this.testResults).filter(r => r === 'known').length;
        const unknownCount = Object.values(this.testResults).filter(r => r === 'unknown').length;
        
        document.getElementById('knownCount').textContent = knownCount;
        document.getElementById('unknownCount').textContent = unknownCount;
    }

    showTestResults() {
        const known = [];
        const unknown = [];
        
        this.cards.forEach(card => {
            const result = this.testResults[card.id];
            if (result === 'known') {
                known.push(card);
            } else if (result === 'unknown') {
                unknown.push(card);
            }
        });

        const total = this.cards.length;
        const tested = known.length + unknown.length;
        const knownPercent = tested > 0 ? Math.round((known.length / tested) * 100) : 0;

        let resultsHTML = `
            <h2 style="color: #667eea; margin-bottom: 20px;">📊 Test Results</h2>
            <div style="text-align: center; margin: 20px 0; padding: 20px; background: #f5f5f5; border-radius: 8px;">
                <div style="font-size: 2.5rem; font-weight: bold; color: #667eea; margin-bottom: 10px;">
                    ${known.length} / ${tested}
                </div>
                <div style="font-size: 1.5rem; color: #666; margin-bottom: 10px;">${knownPercent}% Correct</div>
                <div style="color: #666;">Total Cards: ${total} | Tested: ${tested}</div>
            </div>
        `;

        if (unknown.length > 0) {
            resultsHTML += `
                <h3 style="color: #f44336; margin-top: 30px; margin-bottom: 15px;">📝 Words to Review (${unknown.length})</h3>
                <div style="max-height: 300px; overflow-y: auto; margin-bottom: 20px;">
            `;
            unknown.forEach(card => {
                resultsHTML += `
                    <div style="padding: 12px; margin: 8px 0; background: #ffebee; border-radius: 6px; border-left: 4px solid #f44336;">
                        <strong style="color: #c62828;">${this.escapeHtml(card.front)}</strong>
                        <div style="color: #666; margin-top: 4px; font-size: 0.9rem;">${this.escapeHtml(card.back)}</div>
                    </div>
                `;
            });
            resultsHTML += `</div>`;
        }

        if (known.length > 0) {
            resultsHTML += `
                <h3 style="color: #4caf50; margin-top: 30px; margin-bottom: 15px;">✓ Words You Know (${known.length})</h3>
                <div style="max-height: 300px; overflow-y: auto;">
            `;
            known.forEach(card => {
                resultsHTML += `
                    <div style="padding: 12px; margin: 8px 0; background: #e8f5e9; border-radius: 6px; border-left: 4px solid #4caf50;">
                        <strong style="color: #2e7d32;">${this.escapeHtml(card.front)}</strong>
                        <div style="color: #666; margin-top: 4px; font-size: 0.9rem;">${this.escapeHtml(card.back)}</div>
                    </div>
                `;
            });
            resultsHTML += `</div>`;
        }

        if (tested === 0) {
            resultsHTML = `
                <h2 style="color: #667eea; margin-bottom: 20px;">📊 Test Results</h2>
                <p style="text-align: center; color: #666; margin: 40px 0; padding: 20px;">
                    You haven't tested any cards yet. Start marking cards as "Know" or "Don't Know" to see results!
                </p>
            `;
        }

        document.getElementById('resultsContent').innerHTML = resultsHTML;
        document.getElementById('resultsModal').classList.add('active');
    }

    closeResultsModal() {
        document.getElementById('resultsModal').classList.remove('active');
    }

    saveTestResults() {
        localStorage.setItem('testResults', JSON.stringify(this.testResults));
    }

    loadTestResults() {
        const saved = localStorage.getItem('testResults');
        return saved ? JSON.parse(saved) : {};
    }

    renderStudyCard() {
        const container = document.getElementById('studyCardContainer');
        const progressText = document.getElementById('progressText');
        
        if (!this.currentStudyCard) {
            container.innerHTML = '<p>No cards to study!</p>';
            return;
        }

        const card = this.currentStudyCard;
        // Show study count instead of position
        progressText.textContent = `Card ${this.studyHistory.length} (Unlimited)`;

        // Get test status for this card
        const testStatus = this.testResults[card.id];
        const statusBadge = testStatus 
            ? `<div class="study-card-status ${testStatus}" style="position: absolute; top: 15px; right: 15px; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; font-weight: 600; ${testStatus === 'known' ? 'background: #4caf50; color: white;' : 'background: #f44336; color: white;'}">${testStatus === 'known' ? '✓ Known' : '✗ Review'}</div>`
            : '';

        container.innerHTML = `
            <div class="study-card">
                <div class="study-card-inner" id="studyCardInner">
                    <div class="study-card-front">
                        ${statusBadge}
                        <div class="study-card-label">Word</div>
                        <div class="study-card-content">${this.escapeHtml(card.front)}</div>
                    </div>
                    <div class="study-card-back">
                        ${statusBadge}
                        <div class="study-card-label">Definition</div>
                        <div class="study-card-content">${this.escapeHtml(card.back)}</div>
                    </div>
                </div>
            </div>
            <div class="keyboard-hint">Click card to flip • Use arrow keys to navigate • Space/Enter to flip • Esc to exit</div>
            <div class="keyboard-hint" style="margin-top: 10px; color: #ff9800;">
                💡 Unlimited random cards • Words marked as "Don't Know" appear 4x more often
            </div>
        `;

        // Add flip functionality
        const cardInner = document.getElementById('studyCardInner');
        if (cardInner) {
            cardInner.addEventListener('click', () => {
                this.flipStudyCard();
            });
        }

        // Update navigation buttons
        // Previous is disabled if we're at the first card in history
        document.getElementById('prevBtn').disabled = this.studyHistory.length <= 1;
        // Next is always enabled (unlimited cards)
        document.getElementById('nextBtn').disabled = false;
    }

    flipStudyCard() {
        const cardInner = document.getElementById('studyCardInner');
        if (cardInner) {
            cardInner.classList.toggle('flipped');
        }
    }

    previousCard() {
        // Go back in history
        if (this.studyHistory.length > 1) {
            // Remove current card from history
            this.studyHistory.pop();
            // Set current card to previous one
            this.currentStudyCard = this.studyHistory[this.studyHistory.length - 1];
            this.renderStudyCard();
        }
    }

    nextCard() {
        // Get a new random weighted card
        const newCard = this.getRandomWeightedCard();
        this.currentStudyCard = newCard;
        this.studyHistory.push(newCard);
        this.renderStudyCard();
    }

    openModal(cardId = null) {
        this.editingCardId = cardId;
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modalTitle');
        const frontText = document.getElementById('frontText');
        const backText = document.getElementById('backText');

        if (cardId !== null) {
            // Editing existing card
            const card = this.cards.find(c => c.id === cardId);
            modalTitle.textContent = 'Edit Card';
            frontText.value = card.front;
            backText.value = card.back;
        } else {
            // Adding new card
            modalTitle.textContent = 'Add New Card';
            frontText.value = '';
            backText.value = '';
        }

        modal.classList.add('active');
        frontText.focus();
    }

    closeModal() {
        const modal = document.getElementById('modal');
        modal.classList.remove('active');
        document.getElementById('cardForm').reset();
        this.editingCardId = null;
    }

    saveCard() {
        const frontText = document.getElementById('frontText').value.trim();
        const backText = document.getElementById('backText').value.trim();

        if (!frontText || !backText) {
            alert('Please fill in both front and back of the card.');
            return;
        }

        if (this.editingCardId !== null) {
            // Update existing card
            const card = this.cards.find(c => c.id === this.editingCardId);
            card.front = frontText;
            card.back = backText;
        } else {
            // Add new card
            const newCard = {
                id: Date.now().toString(),
                front: frontText,
                back: backText
            };
            this.cards.push(newCard);
        }

        this.saveCards();
        this.renderCards();
        if (this.studyMode) {
            this.renderStudyCard();
        }
        this.closeModal();
    }

    deleteCard(cardId) {
        if (confirm('Are you sure you want to delete this card?')) {
            this.cards = this.cards.filter(c => c.id !== cardId);
            this.saveCards();
            this.renderCards();
            if (this.studyMode) {
                if (this.currentStudyIndex >= this.cards.length) {
                    this.currentStudyIndex = Math.max(0, this.cards.length - 1);
                }
                this.renderStudyCard();
            }
        }
    }

    renderCards() {
        const container = document.getElementById('cardContainer');
        const emptyState = document.getElementById('emptyState');

        container.innerHTML = '';

        if (this.cards.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        this.cards.forEach(card => {
            const cardElement = this.createCardElement(card);
            container.appendChild(cardElement);
        });
    }

    createCardElement(card) {
        const flashCard = document.createElement('div');
        flashCard.className = 'flash-card';

        const cardInner = document.createElement('div');
        cardInner.className = 'card-inner';

        // Front of card
        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.innerHTML = `
            <div class="card-label">Word</div>
            <div class="card-content">${this.escapeHtml(card.front)}</div>
        `;

        // Card actions (edit, delete) for front
        const cardActionsFront = document.createElement('div');
        cardActionsFront.className = 'card-actions';
        
        const editBtnFront = document.createElement('button');
        editBtnFront.textContent = '✏️ Edit';
        editBtnFront.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            this.openModal(card.id);
        };

        const deleteBtnFront = document.createElement('button');
        deleteBtnFront.textContent = '🗑️ Delete';
        deleteBtnFront.className = 'btn-danger';
        deleteBtnFront.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            this.deleteCard(card.id);
        };

        cardActionsFront.appendChild(editBtnFront);
        cardActionsFront.appendChild(deleteBtnFront);
        cardFront.appendChild(cardActionsFront);

        // Back of card
        const cardBack = document.createElement('div');
        cardBack.className = 'card-back';
        cardBack.innerHTML = `
            <div class="card-label">Definition</div>
            <div class="card-content">${this.escapeHtml(card.back)}</div>
        `;

        // Card actions (edit, delete) for back
        const cardActionsBack = document.createElement('div');
        cardActionsBack.className = 'card-actions';
        
        const editBtnBack = document.createElement('button');
        editBtnBack.textContent = '✏️ Edit';
        editBtnBack.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            this.openModal(card.id);
        };

        const deleteBtnBack = document.createElement('button');
        deleteBtnBack.textContent = '🗑️ Delete';
        deleteBtnBack.className = 'btn-danger';
        deleteBtnBack.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            this.deleteCard(card.id);
        };

        cardActionsBack.appendChild(editBtnBack);
        cardActionsBack.appendChild(deleteBtnBack);
        cardBack.appendChild(cardActionsBack);

        // Flip on click (but not when clicking buttons)
        cardInner.addEventListener('click', (e) => {
            // Don't flip if clicking on a button
            if (e.target.tagName === 'BUTTON' || e.target.closest('.card-actions')) {
                return;
            }
            cardInner.classList.toggle('flipped');
        });

        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        flashCard.appendChild(cardInner);

        return flashCard;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveCards() {
        localStorage.setItem('flashCards', JSON.stringify(this.cards));
    }

    loadCards() {
        const saved = localStorage.getItem('flashCards');
        return saved ? JSON.parse(saved) : [];
    }

    reloadDefaultWords() {
        if (confirm('This will reset all test results and add all default SAT words back. Any words you\'ve deleted will be restored. Continue?')) {
            // Reset test results
            this.testResults = {};
            this.saveTestResults();
            
            // Reload default words
            const defaultWords = this.getDefaultSATWords();
            const existingIds = new Set(this.cards.map(c => c.id));
            const newDefaultWords = defaultWords.filter(w => !existingIds.has(w.id));
            
            if (newDefaultWords.length > 0) {
                this.cards = [...this.cards, ...newDefaultWords];
                this.saveCards();
                this.renderCards();
                
                // Update test stats if in What You Know mode
                if (this.whatYouKnowMode) {
                    this.updateTestStats();
                }
                
                alert(`Test results reset! Added ${newDefaultWords.length} default SAT words!`);
            } else {
                // Even if no new words, still reset test results
                alert('Test results reset! All default SAT words are already present.');
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FlashCardApp();
});
